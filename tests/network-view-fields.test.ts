import test from 'node:test';
import assert from 'node:assert/strict';
import { Session } from '../src/client/session.ts';
import { createGameServer } from '../src/server/service.ts';
import { liveRooms } from '../src/server/GraveRoom.ts';
import { PlayerState } from '../src/shared/network-state.ts';
import { idleInput, implementedClassIds } from '../src/shared/protocol.ts';
import { data } from '../src/shared/game.ts';
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(check: () => boolean) {
  const end = Date.now() + 6000;
  while (!check()) {
    assert(Date.now() < end, 'Player view timed out');
    await wait(10);
  }
}
test(
  'real peer views preserve every player wire field and decoded build without serializing the schema twice',
  { timeout: 20000 },
  async (t) => {
    const descriptor = Object.getOwnPropertyDescriptor(
      PlayerState.prototype,
      'toJSON',
    );
    const original = PlayerState.prototype.toJSON;
    let conversions = 0;
    Object.defineProperty(PlayerState.prototype, 'toJSON', {
      configurable: true,
      value: function (this: PlayerState) {
        conversions++;
        return original.call(this);
      },
    });
    const { server, httpServer } = createGameServer({ audience: 'public' }),
      peers: Session[] = [];
    t.after(async () => {
      if (descriptor)
        Object.defineProperty(PlayerState.prototype, 'toJSON', descriptor);
      else Reflect.deleteProperty(PlayerState.prototype, 'toJSON');
      await Promise.allSettled(peers.map((s) => s.close()));
      await server.gracefullyShutdown(false);
    });
    await server.listen(0, '127.0.0.1');
    const address = httpServer.address();
    assert(address && typeof address === 'object');
    for (const classId of implementedClassIds) {
      const s = new Session('http://127.0.0.1:' + address.port);
      peers.push(s);
      await s.connect(
        { name: 'QA ' + classId, classId, mode: 'raid', difficulty: 'normal' },
        peers.length === 1 ? undefined : { roomId: peers[0].room!.roomId },
      );
    }
    await until(() => peers.every((s) => s.view?.players.length === implementedClassIds.length));
    const host = peers[0],
      live = liveRooms.get(host.room!.roomId)!;
    host.start();
    await until(() => peers.every((s) => s.view?.phase === 'combat'));
    for (const p of live.game.players.values()) p.invulnerableUntil = 1e9;
    host.setMatchPaused(true);
    await until(() => peers.every((s) => s.view?.matchPaused === true));
    // Raid's starting coins already exceed 301. Require a genuinely new
    // snapshot from each peer before comparing the private and public fields.
    const targets = new Map<string, { coins: number; qAt: number; eAt: number }>();
    for (const [index, p] of [...live.game.players.values()].entries()) {
      p.coins = 301 + index;
      p.skills = [
        data.skills.find((s) => s.classId === p.classId && !s.prerequisite)!.id,
      ];
      p.upgrades = { damage: 1 };
      p.shield = 5 + index;
      p.qAt = 14 + index;
      p.eAt = 27 + index;
      p.selfRevives = 1;
      targets.set(p.id, { coins: p.coins, qAt: p.qAt, eAt: p.eAt });
    }
    await until(() =>
      peers.every((s) => s.view!.players.length === targets.size && s.view!.players.every((p) => {
        const target = targets.get(p.id);
        return target && p.coins === target.coins && p.qAt === target.qAt && p.eAt === target.eAt;
      })),
    );
    for (const s of peers)
      for (const wire of s.room!.state.players.values()) {
        const { lineworkOwner, pen, ...expected } = original.call(wire) as Record<string, unknown>;
        const shared = JSON.parse(wire.build);
        assert(!Object.hasOwn(shared.kit, 'retinueCommands'), 'Commands must never travel in the shared build');
        const ownsCommands = wire.classId === 'summoner' && wire.id === s.id;
        if (ownsCommands) {
          const expectedCommands = live.game.kitStatus(s.id).retinueCommands!;
          assert.deepEqual(Object.keys(expectedCommands).sort(), ['e','escort','focus','hold','q','ultimate']);
          assert(Object.values(expectedCommands).every(value => typeof value === 'boolean'));
          assert.equal(expectedCommands.e, false, 'No companion is present for Gather');
          assert.equal(expectedCommands.focus, false, 'No mark is present for Focus');
          assert.deepEqual(JSON.parse(String(lineworkOwner)), { retinueCommands: expectedCommands });
          shared.kit = { ...shared.kit, retinueCommands: expectedCommands };
        } else {
          assert.equal(lineworkOwner, wire.id === s.id ? '' : undefined, 'No other peer receives these commands');
        }
        const view = s.view!.players.find(
          (p) => p.id === wire.id,
        )! as unknown as Record<string, unknown>;
        assert(!('lineworkOwner' in view), 'The private wire field is decoded into kit');
        assert.equal(pen, wire.id === s.id ? '' : undefined, 'Only the owner receives the empty pen field');
        assert(!('pen' in view), 'An empty wire pen decodes to an absent optional trail');
        for (const [key, value] of Object.entries(expected)) {
          const actual =
            key === 'x' || key === 'y'
              ? Number(value) / 4
              : key === 'aim'
                ? Number(value) / 1000
                : value;
          assert.deepEqual(
            view[key],
            actual,
            'Wire field ' + key + ' differs for ' + wire.classId,
          );
        }
        assert.equal(Object.hasOwn(view.kit as object, 'retinueCommands'), ownsCommands);
        for (const [key, value] of Object.entries(shared))
          assert.deepEqual(view[key], value, 'Decoded build field ' + key);
      }
    assert.equal(
      conversions,
      0,
      'Player views must read the wire fields directly',
    );
  },
);

test(
  'only the drawing guest receives its pen and an interruption removes it from the next network view',
  { timeout: 20000 },
  async (t) => {
    const { server, httpServer } = createGameServer({ audience: 'testing' });
    const peers: Session[] = [];
    t.after(async () => {
      await Promise.allSettled(peers.map((s) => s.close()));
      await server.gracefullyShutdown(false);
    });
    await server.listen(0, '127.0.0.1');
    const address = httpServer.address();
    assert(address && typeof address === 'object');
    const endpoint = 'http://127.0.0.1:' + address.port;
    const host = new Session(endpoint);
    const guest = new Session(endpoint);
    peers.push(host, guest);
    const options = {
      mode: 'raid',
      difficulty: 'normal',
      openingBossId: 'uncounted',
      openingArenaId: 'gatehouse',
      arenaSelection: 'fixed',
    } as const;
    await host.connect({ ...options, name: 'Reader', classId: 'soldier' });
    const roomId = host.room!.roomId;
    await guest.connect({ ...options, name: 'Writer', classId: 'engineer' }, { roomId });
    await until(() => peers.every((s) => s.view?.players.length === 2));
    host.start();
    await until(() => peers.every((s) => s.view?.phase === 'combat'));
    host.setMatchPaused(true);
    await until(() => peers.every((s) => s.view?.matchPaused === true));

    // Advance only the authoritative simulation while the server sends real paused patches.
    const game = liveRooms.get(roomId)!.game;
    assert.equal(game.boss.id, 'uncounted');
    const writer = game.players.get(guest.id)!;
    assert(writer && host.id !== writer.id);
    for (const p of game.players.values()) p.invulnerableUntil = 1e9;
    const ledger = game.director.endless.uncounted;
    const start = game.combatTick;
    while (!ledger.cues().length && game.combatTick - start < 400) game.step();
    const page = ledger.cues()[0];
    assert(page);
    Object.assign(writer, page.left);
    for (let i = 0; i < 5; i++) {
      assert(game.submitInput(writer.id, {
        ...idleInput(),
        moveX: 0.65,
        interact: true,
        sequence: writer.ack + 1,
        clientTick: game.combatTick,
      }));
      game.step();
    }
    const draft = ledger.pen(writer.id);
    assert(draft && draft.points.length > 1);
    const wire = (s: Session) => s.room!.state.players.get(writer.id)!;
    const player = (s: Session) => s.view!.players.find((p) => p.id === writer.id)!;
    const patched = () => peers.every((s) => s.view?.combatTick === game.combatTick);
    await until(patched);
    assert.deepEqual(JSON.parse(wire(guest).pen), draft);
    assert.deepEqual(player(guest).pen, draft);
    assert.equal(wire(host).pen, undefined, 'The host never receives the guest’s encoded trail');
    assert(!('pen' in player(host)));
    for (const s of peers) {
      assert(!('pen' in JSON.parse(wire(s).build)));
      assert(!/"(?:pen|drafts)":/.test(JSON.stringify(s.view!.bossCues)));
    }
    assert.deepEqual(host.view!.bossCues, guest.view!.bossCues);
    game.boss.staggerUntil = game.combatTick + 20;
    game.step();
    assert.equal(ledger.pen(writer.id), undefined);
    await until(patched);
    for (const s of peers) {
      assert.equal(wire(s).pen, s === guest ? '' : undefined);
      assert(!('pen' in player(s)));
    }
  },
);

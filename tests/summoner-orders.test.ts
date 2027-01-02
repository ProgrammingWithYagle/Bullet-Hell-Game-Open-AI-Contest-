import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Game } from '../src/shared/game.ts';
import { idleInput, type InputFrame } from '../src/shared/protocol.ts';
import { viewOf } from '../src/shared/view.ts';
import { bondIds } from '../src/shared/summoner-bond.ts';
import { menuBundle, menuEnvironment } from './helpers/menu-fixture.ts';
import { RetinueControls } from '../src/client/retinue-controls.ts';
import { drawBondTarget } from '../src/client/summoner-bond-presentation.ts';

const messages = JSON.parse(readFileSync('locales/en.json', 'utf8')).messages;
const translate = (key: string, args: Record<string, string | number> = {}) =>
  Object.entries(args).reduce(
    (s, [k, v]) => s.replaceAll('{' + k + '}', String(v)),
    String(messages[key] ?? key),
  );
const stubs = {
  'i18n.ts': 'const messages=' + JSON.stringify(messages) + ';export const t=key=>messages[key]??key;',
};

function trial(build: 'regular' | 'bond' | 'homeward') {
  const game = new Game({
    mode: build === 'homeward' ? 'raid' : 'standard',
    difficulty: 'normal',
    seed: 73,
    openingArenaId: 'gatehouse',
    arenaSelection: 'fixed',
    maxPlayers: 2,
  });
  const p = game.addPlayer('caller', 'Joss', 'summoner');
  const peer = game.addPlayer('friend', 'Friend', 'summoner');
  const purchase = (item: string) =>
    assert(game.transact(p.id, { kind: 'skill', item, id: 'learn-' + item }).ok);
  if (build !== 'regular') {
    purchase('summoner-bonds-1');
    purchase(bondIds.entry);
    if (build === 'homeward') purchase(bondIds.homeward);
  }
  assert(game.start());
  game.boss.staggerUntil = 1100;
  function tick(frame: Partial<InputFrame> = {}) {
    assert(
      game.submitInput(p.id, { ...idleInput(), sequence: p.ack + 1, clientTick: game.combatTick, ...frame }),
    );
    game.step();
    game.drainEvents();
  }
  const own = () => viewOf(game, p.id).players.find((row) => row.id === p.id)!;
  const other = () => viewOf(game, peer.id).players.find((row) => row.id === p.id)!;
  return { game, p, peer, tick, own, other };
}

for (const build of ['regular', 'bond'] as const)
  test(build + ' Call and Gather indicators follow actual casts through natural cooldowns', async (t) => {
    const { summonerActions, summonerBlocked } = (await menuBundle(
      t,
      'src/client/summoner-cohort-actions.ts',
      stubs,
    )) as typeof import('../src/client/summoner-cohort-actions.ts');
    const { game, p, tick, own, other } = trial(build);
    function press(key: 'q' | 'e' | 'ultimate', allowed: boolean) {
      const player = own(),
        now = game.combatTick;
      const cooldown = key === 'q' ? 'qAt' : key === 'e' ? 'eAt' : 'ultimateAt';
      const old = p[cooldown];
      assert.equal(player.kit.retinueCommands?.[key], allowed);
      assert.equal(summonerBlocked(player, key), !allowed);
      assert.equal(summonerBlocked(player, 'dodge'), false);
      if (key === 'q') assert.equal(summonerActions(player, now).qBlocked, !allowed);
      assert(!Object.hasOwn(other().kit, 'retinueCommands'));
      tick({ [key]: true });
      assert.equal(p[cooldown] > old, allowed);
    }
    function wait() {
      while (game.combatTick < p.qAt && game.combatTick < 1000) tick();
      assert.equal(game.combatTick, p.qAt);
    }
    press('e', false);
    press('q', true);
    press('q', false);
    wait();
    if (build === 'regular') {
      press('q', true);
      wait();
    }
    assert.equal(own().kit.retinuePermanent, build === 'regular' ? 4 : 2);
    press('q', false);
    press('e', true);
    press('e', false);
    press('ultimate', true);
    press('ultimate', false);
    const unit = game.retinue.owned(p.id).find((e) => !e.temporary)!;
    game.retinue.hit(unit.id, unit.maxHealth * 10, game.combatTick);
    assert.equal(own().kit.retinuePermanent, build === 'regular' ? 3 : 1);
    press('q', true);
  });

test('a temporary Warder alone can Gather while Call remains available and Open Muster stays locked', () => {
  const { game, p, tick, own } = trial('regular');
  tick({ ultimate: true });
  assert(game.retinue.owned(p.id).length && game.retinue.owned(p.id).every((u) => u.temporary));
  // Isolate the existing Muster restriction from the ability timer.
  p.ultimateAt = 0;
  const state = own().kit.retinueCommands!;
  assert.deepEqual([state.q, state.e, state.ultimate], [true, true, false]);
  tick({ e: true, ultimate: true });
  assert(p.eAt > game.combatTick && p.ultimateAt === 0);
});

test('reading command and placement previews leaves the next cast, IDs and credited damage unchanged', () => {
  const a = trial('regular'),
    b = trial('regular');
  for (let i = 0; i < 68; i++) {
    for (let j = 0; j < 3; j++) {
      a.own();
      a.other();
    }
    const input = { q: i === 2, ultimate: i === 10, fire: true, aim: 0 };
    a.tick(input);
    b.tick(input);
    assert.deepEqual(a.game.retinue.snapshot(), b.game.retinue.snapshot());
    assert.equal(a.p.damageDealt, b.p.damageDealt);
    assert.deepEqual([...a.game.shots.keys()], [...b.game.shots.keys()]);
  }
});

test('the private repair marker follows the selected unit, then yields to the tether and the cancellation warning', async (t) => {
  const { game, p, tick, own, other } = trial('homeward');
  const env = menuEnvironment(t),
    root = env.host as unknown as HTMLElement;
  const panel = new RetinueControls(root, translate, () => assert.fail('unexpected order'));
  const update = () => panel.update(viewOf(game, p.id), p.id, false, 'N');
  tick({ q: true });
  const [first, second] = game.retinue.owned(p.id);
  for (const [i, u] of [first, second].entries()) {
    Object.assign(u, { x: p.x + 72, y: p.y + 20 * i, attackAt: 2000 });
    game.retinue.hit(u.id, (u.maxHealth * (i + 1)) / 5, game.combatTick);
  }
  update();
  assert.equal(own().kit.bond?.unit, second.id);
  assert.equal(other().kit.bond, undefined);
  const selected = () => root.querySelector('[data-bond-target]')!.textContent!;
  assert(selected().includes(translate('ui.retinue.' + second.kind)));
  game.retinue.hit(first.id, first.maxHealth / 2, game.combatTick);
  update();
  assert.equal(own().kit.bond?.unit, first.id);
  assert(selected().includes(translate('ui.retinue.' + first.kind)));
  const strokes: number[][] = [],
    colors: number[] = [];
  const pen = {
    lineStyle(_w: number, color: number) {
      colors.push(color);
      return this;
    },
    lineBetween(...nums: number[]) {
      strokes.push(nums);
      return this;
    },
    fillStyle() {
      return this;
    },
    fillCircle() {
      return this;
    },
  };
  for (const row of [other(), own()])
    for (const unit of game.retinue.snapshot()) drawBondTarget(pen, row, unit, unit.x, unit.y, true);
  assert.equal(strokes.length, 4);
  assert.deepEqual(colors, [0x10221b, 0xffffff]);
  assert(strokes.every((line) => line.every(Number.isFinite)));
  const focus = p.ammo;
  tick({ technique2: true });
  update();
  assert.equal(p.ammo, focus - 2);
  assert.equal(own().kit.bond?.stage, 'returning');
  assert(root.querySelector('small')!.textContent!.includes('Gather or a new order ends the bond'));
  drawBondTarget(pen, own(), first, first.x, first.y, true);
  assert.equal(strokes.length, 4);
  assert(!game.orderRetinue(p.id, 'focus'), 'No mark exists for Focus');
  assert.equal(own().kit.bond?.stage, 'returning', 'A rejected order preserves the paid return');
  assert.equal(p.ammo, focus - 2);
  assert(game.orderRetinue(p.id, 'escort'));
  update();
  assert.equal(own().kit.bond?.stage, 'recovering');
  assert.equal(root.querySelector('[data-bond-target]'), null);
  assert(!root.querySelector('small')!.textContent!.includes('ends the bond'));
  assert.equal(p.ammo, focus - 2);
  panel.dispose();
});

test('linked actions identify the right attacker even with the same health and timing', async (t) => {
  const { summonerBondLabel } = (await menuBundle(
    t,
    'src/client/summoner-cohort-actions.ts',
    stubs,
  )) as typeof import('../src/client/summoner-cohort-actions.ts');
  const player = trial('bond').own();
  player.kit.bond = { stage: 'linked', unit: 1, until: 180, recoveryAt: 250 };
  assert.equal(summonerBondLabel(player), 'Let your companion hit the mark');
  player.kit.bond.fitting = 'close';
  assert.equal(summonerBondLabel(player), 'Hit the mark with your beacon');
});

test('Cycling with no alternative preserves the current order and active bond', (t) => {
  const env = menuEnvironment(t),
    root = env.host as unknown as HTMLElement;
  const commands: string[] = [];
  const panel = new RetinueControls(root, translate, (order) => commands.push(order));
  const { game, p, tick } = trial('regular');
  tick({ q: true });
  const view = viewOf(game, p.id),
    caller = view.players.find((v) => v.id === p.id)!;
  const commandsAtStart = caller.kit.retinueCommands!;
  assert(commandsAtStart.escort);
  caller.kit.bond = { stage: 'linked', unit: game.retinue.owned(p.id)[0].id, until: 121, recoveryAt: 191 };
  caller.kit.retinueCommands = { ...commandsAtStart, hold: false, focus: false };
  panel.update(view, p.id, false, 'N');
  panel.cycle();
  assert.deepEqual(commands, []);
  caller.kit.retinueCommands.focus = true;
  panel.update(view, p.id, false, 'N');
  panel.cycle();
  assert.deepEqual(commands, ['focus']);
  panel.dispose();
});

import test from "node:test";
import assert from "node:assert/strict";
import {
  bellSoundSpecs,
  isBellSound,
  playBellSound,
} from "../src/client/bell-sound.ts";
test("each encounter note has a distinct bounded synthesis specification", () => {
  assert(isBellSound("bell-toll"));
  assert(isBellSound("bell-answer"));
  assert(isBellSound("bell-clapper"));
  assert(isBellSound("hourglass-first"));
  assert(isBellSound("hourglass-return"));
  assert(isBellSound("hourglass-cross"));
  assert(isBellSound("colossus-pull"));
  assert(isBellSound("colossus-snap"));
  assert(isBellSound("colossus-break"));
  assert(isBellSound("caliper-mark"));
  assert(isBellSound("caliper-ruled"));
  assert(isBellSound("caliper-exposed"));
  assert(isBellSound("garden-growth"));
  assert(isBellSound("garden-prune"));
  assert(isBellSound("garden-pod"));
  assert(isBellSound("fold-mark"));
  assert(isBellSound("fold-return"));
  assert(isBellSound("fold-open"));
  assert(isBellSound("choir-move"));
  assert(isBellSound("choir-cast"));
  assert(isBellSound("choir-silence"));
  assert(isBellSound("abbess-gather"));
  assert(isBellSound("abbess-wave"));
  assert(isBellSound("abbess-vigil"));
  assert(isBellSound("judge-warning"));
  assert(isBellSound("judge-strike"));
  assert(isBellSound("judge-reprieve"));
  assert(isBellSound("pallbearer-open"));
  assert(isBellSound("pallbearer-cover"));
  assert(isBellSound("foreman-vent"));
  assert(isBellSound("foreman-open"));
  assert(isBellSound("canal-surface"));
  assert(isBellSound("canal-cut"));
  assert(isBellSound("clockmender-tick"));
  assert(isBellSound("clockmender-open"));
  assert(isBellSound("seamstress-needle"));
  assert(isBellSound("seamstress-cut"));
  assert(!isBellSound("warning"));
  assert(!isBellSound("__proto__"));
  assert.equal(
    new Set(Object.values(bellSoundSpecs).map((s) => s.frequency)).size,
    Object.keys(bellSoundSpecs).length,
  );
  for (const s of Object.values(bellSoundSpecs)) {
    assert(s.duration > 0 && s.duration <= 1);
    assert.equal(s.ratios.length, 3);
    assert(s.levels.reduce((a, b) => a + b, 0) < 0.2);
  }
});
test("each real bell cue schedules exactly three bounded partials and releases its voice once after all nodes disconnect", () => {
  for (const id of Object.keys(bellSoundSpecs) as (keyof typeof bellSoundSpecs)[]) {
    const tones: {
        onended: () => void;
        stops: number[];
        starts: number[];
        disconnected: number;
      }[] = [],
      gains: { disconnected: number }[] = [];
    let ended = 0;
    const param = { setValueAtTime() {}, exponentialRampToValueAtTime() {} };
    const context = {
      currentTime: 7,
      destination: {},
      createOscillator() {
        const n = {
          frequency: param,
          type: "sine",
          onended: () => {},
          starts: [] as number[],
          stops: [] as number[],
          disconnected: 0,
          connect(g: unknown) {
            return g;
          },
          start(t: number) {
            this.starts.push(t);
          },
          stop(t: number) {
            this.stops.push(t);
          },
          disconnect() {
            this.disconnected++;
          },
        };
        tones.push(n);
        return n;
      },
      createGain() {
        const n = {
          gain: param,
          disconnected: 0,
          connect() {
            return this;
          },
          disconnect() {
            this.disconnected++;
          },
        };
        gains.push(n);
        return n;
      },
    };
    playBellSound(context as unknown as AudioContext, id, 0.4, () => ended++);
    assert.equal(tones.length, 3);
    assert.equal(gains.length, 3);
    for (const t of tones) {
      assert.deepEqual(t.starts, [7]);
      assert.equal(t.stops.length, 1);
      assert(t.stops[0] > 7 && t.stops[0] < 8.1);
    }
    tones[0].onended();
    tones[1].onended();
    assert.equal(ended, 0);
    tones[2].onended();
    assert.equal(ended, 1);
    assert(tones.every((t) => t.disconnected === 1));
    assert(gains.every((g) => g.disconnected === 1));
  }
});

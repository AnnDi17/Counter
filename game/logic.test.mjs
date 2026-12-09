import assert from "node:assert/strict";
import test from "node:test";
import {
  TICKETS,
  approachSpeed,
  createRun,
  gateY,
  makeSpirit,
  paleChance,
  resizeRun,
  spawnGap,
  stageOf,
  step,
  welcomeRadius,
} from "./logic.js";

function place(run, fields) {
  const spirit = makeSpirit(run, fields);
  run.spirits = [spirit];
  run.spawnIn = 100;
  return spirit;
}

function nudge(run, input) {
  return step(run, input ?? { lanternX: run.lanternX }, 0.08, () => 0.5);
}

test("geometry follows the screen", () => {
  assert.equal(gateY(800), 224);
  assert.equal(welcomeRadius(400), 64);
  assert.equal(welcomeRadius(200), 52);
  assert.ok(Math.abs(welcomeRadius(1000) - 70.4) < 1e-6);
  assert.equal(stageOf(1200).width, 440);
  assert.equal(stageOf(1200).left, 380);
  assert.equal(approachSpeed(800, 0), 64);
  assert.equal(approachSpeed(800, 80), 160);
  assert.ok(approachSpeed(800, 40) > approachSpeed(800, 0));
  assert.ok(Math.abs(spawnGap(0) - 1.7) < 1e-9);
  assert.ok(Math.abs(spawnGap(80) - 0.75) < 1e-9);
});

test("a warm guest in the light scores and leaves", () => {
  const run = createRun(400, 800);
  place(run, { x: run.lanternX });
  const events = nudge(run);
  assert.equal(events[0].type, "welcome");
  assert.equal(events[0].points, 10);
  assert.equal(run.score, 10);
  assert.equal(run.combo, 2);
  assert.equal(run.welcomed, 1);
  assert.equal(run.tickets, TICKETS);
  assert.equal(run.spirits.length, 0);
});

test("a second welcome in the window pays the combo", () => {
  const run = createRun(400, 800);
  place(run, { x: run.lanternX });
  nudge(run);
  place(run, { x: run.lanternX });
  const events = nudge(run);
  assert.equal(events[0].points, 20);
  assert.equal(run.score, 30);
  assert.equal(run.combo, 3);
});

test("combo falls back to one after the window", () => {
  const run = createRun(400, 800);
  place(run, { x: run.lanternX });
  nudge(run);
  for (let i = 0; i < 14; i++) {
    run.spawnIn = 100;
    run.spirits = [];
    step(run, { lanternX: run.lanternX }, 0.2, () => 0.5);
  }
  assert.equal(run.combo, 1);
  place(run, { x: run.lanternX });
  const events = nudge(run);
  assert.equal(events[0].points, 10);
});

test("the first warm miss is a lesson and costs no ticket", () => {
  const run = createRun(400, 800);
  place(run, { x: 30 });
  const events = nudge(run);
  assert.equal(events[0].type, "miss");
  assert.equal(events[0].lesson, true);
  assert.equal(run.tickets, TICKETS);
  assert.equal(run.banner, "Держи гостя в свете порога");
  assert.equal(run.score, 0);
});

test("a later warm miss costs a ticket, and invuln absorbs a cluster", () => {
  const run = createRun(400, 800);
  run.taught = true;
  place(run, { x: 30 });
  nudge(run);
  assert.equal(run.tickets, TICKETS - 1);
  place(run, { x: 30 });
  nudge(run);
  assert.equal(run.tickets, TICKETS - 1);
  assert.ok(run.invuln > 0);
});

test("letting the pale guest into the light costs a ticket even on the first miss", () => {
  const run = createRun(400, 800);
  place(run, { kind: "pale", x: run.lanternX, shape: "mask", warn: "мимо" });
  const events = nudge(run);
  assert.equal(events[0].type, "miss");
  assert.equal(events[0].lesson, false);
  assert.equal(run.tickets, TICKETS - 1);
  assert.equal(run.refused, 0);
});

test("keeping the pale guest out of the light scores more", () => {
  const run = createRun(400, 800);
  place(run, { kind: "pale", x: 36, shape: "mask", warn: "мимо" });
  const events = nudge(run);
  assert.equal(events[0].type, "refuse");
  assert.equal(events[0].points, 25);
  assert.equal(run.refused, 1);
  assert.equal(run.welcomed, 0);
  assert.equal(run.tickets, TICKETS);
});

test("four real misses end the night and do not drive tickets below zero", () => {
  const run = createRun(400, 800);
  run.taught = true;
  for (let i = 0; i < 4; i++) {
    for (let n = 0; n < 6; n++) {
      run.spawnIn = 100;
      run.spirits = [];
      step(run, { lanternX: 200 }, 0.2, () => 0.5);
    }
    place(run, { x: 30 });
    nudge(run);
  }
  assert.equal(run.tickets, 0);
  assert.equal(run.over, true);
  const before = run.elapsed;
  place(run, { x: 30 });
  const events = nudge(run);
  assert.equal(events.length, 0);
  assert.equal(run.tickets, 0);
  assert.equal(run.elapsed, before);
});

test("a guest below the threshold is not resolved yet", () => {
  const run = createRun(400, 800);
  place(run, { y: gateY(run.h) + 80 });
  nudge(run);
  assert.equal(run.score, 0);
  assert.equal(run.spirits.length, 1);
});

test("the lantern eases toward the finger and stays on screen", () => {
  const run = createRun(400, 800);
  run.lanternX = 100;
  run.spawnIn = 100;
  step(run, { lanternX: 300 }, 0.25, () => 0.5);
  assert.ok(run.lanternX > 250 && run.lanternX < 295);
  step(run, { lanternX: 9999 }, 0.25, () => 0.5);
  assert.ok(run.lanternX <= 372);
  const parked = run.lanternX;
  step(run, { lanternX: null }, 0.2, () => 0.5);
  assert.equal(run.lanternX, parked);
});

test("a long pause does not simulate more than a quarter second", () => {
  const run = createRun(400, 800);
  run.spawnIn = 100;
  step(run, null, 10, () => 0.5);
  assert.ok(run.elapsed <= 0.25 + 1e-9);
  assert.ok(run.elapsed > 0.2);
});

test("pale guests stay out of the opening, then one can arrive", () => {
  const early = createRun(400, 800);
  assert.equal(paleChance(early), 0);
  early.spawnIn = 0.01;
  step(early, null, 0.05, () => 0);
  assert.equal(early.spirits[0].kind, "warm");
  assert.equal(early.seenPale, false);

  const later = createRun(400, 800);
  later.elapsed = 20;
  later.spawnIn = 0.01;
  assert.ok(paleChance(later) > 0);
  step(later, null, 0.05, () => 0);
  assert.equal(later.spirits[0].kind, "pale");
  assert.equal(later.spirits[0].warn, "мимо");
  assert.equal(later.banner, "Бледный гость — мимо света");
});

test("resize keeps the lantern and guests in the same place on screen", () => {
  const run = createRun(200, 400);
  run.lanternX = 100;
  run.spirits.push(makeSpirit(run, { x: 50, y: 300 }));
  resizeRun(run, 0, 400);
  assert.equal(run.w, 200);
  resizeRun(run, 300, 800);
  assert.equal(run.lanternX, 150);
  assert.equal(run.spirits[0].x, 75);
  assert.equal(run.spirits[0].y, 600);
});

test("a wide window keeps guests on the bathhouse", () => {
  const run = createRun(1200, 800);
  const stage = stageOf(1200);
  run.spawnIn = 0.01;
  step(run, { lanternX: 20 }, 0.2, () => 0.3);
  assert.ok(run.lanternX >= stage.left + 20 && run.lanternX <= stage.right - 20);
  for (const spirit of run.spirits) {
    assert.ok(spirit.x >= stage.left + 20 && spirit.x <= stage.right - 20);
  }
  resizeRun(run, 390, 700);
  const narrow = stageOf(390);
  assert.ok(run.lanternX >= narrow.left && run.lanternX <= narrow.right);
  for (const spirit of run.spirits) {
    assert.ok(spirit.x >= narrow.left && spirit.x <= narrow.right);
  }
});

test("a random night stays finite", () => {
  const random = (() => {
    let seed = 7;
    return () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  })();
  const run = createRun(390, 800);
  let x = 180;
  for (let i = 0; i < 1800; i++) {
    x += Math.sin(i / 17) * 14;
    step(run, { lanternX: x }, 1 / 60, random);
    assert.equal(Number.isFinite(run.score), true);
    assert.ok(run.tickets >= 0 && run.tickets <= TICKETS);
    assert.ok(run.spirits.length <= 7);
    for (const spirit of run.spirits) {
      assert.ok(spirit.x >= 24 && spirit.x <= run.w - 24);
      assert.equal(Number.isFinite(spirit.y), true);
    }
    if (run.over) break;
  }
});

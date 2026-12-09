import assert from "node:assert/strict";
import test from "node:test";
import {
  COALS_NEEDED,
  LANTERNS,
  board,
  createRun,
  dropCoal,
  exits,
  go,
  grabCoal,
  journal,
  pull,
  questLine,
  seat,
  takeDumpling,
  wash,
} from "./logic.js";

function lightBoiler(run) {
  go(run, "boiler");
  for (let i = 0; i < COALS_NEEDED; i++) {
    assert.equal(grabCoal(run).ok, true);
    assert.equal(dropCoal(run, "furnace").ok, true);
  }
}

function seatWell(run) {
  go(run, "hall");
  assert.equal(seat(run, "frog", "heat").result, "seated");
  assert.equal(seat(run, "radish", "herb").result, "seated");
  assert.equal(seat(run, "child", "quiet").result, "seated");
  assert.equal(seat(run, "pale", "quiet").result, "seated");
}

test("the quest names the work before the boat", () => {
  const run = createRun();
  assert.equal(journal(run).current.id, "enter");
  assert.equal(exits(run).join(), "boiler");
  assert.equal(go(run, "hall").ok, false);
  go(run, "boiler");
  assert.equal(journal(run).current.id, "boiler");
  assert.match(questLine(run), /0 из 3/);
});

test("only the furnace keeps a coal", () => {
  const run = createRun();
  go(run, "boiler");
  grabCoal(run);
  assert.equal(dropCoal(run, "gutter").zone, "gutter");
  assert.equal(run.coalsLit, 0);
  assert.equal(run.token, false);
  assert.equal(run.coalReady, true);
  grabCoal(run);
  dropCoal(run, "floor");
  assert.equal(run.coalsLit, 0);
  lightBoiler(run);
  assert.equal(run.token, true);
  assert.equal(run.coalReady, false);
  assert.equal(grabCoal(run).ok, false);
  assert.ok(exits(run).includes("hall"));
});

test("the good night returns the name and boards", () => {
  const run = createRun();
  lightBoiler(run);
  seatWell(run);
  assert.equal(run.bell, true);
  assert.equal(run.paleFollows, false);
  assert.ok(exits(run).includes("tub"));
  assert.equal(exits(run).includes("kitchen"), false);
  go(run, "tub");
  assert.equal(run.tub.find((item) => item.slip).buried, false);
  assert.equal(pull(run, "boot", true).reason, "hook");
  assert.equal(pull(run, "wheel", false).reason, "inside");
  assert.equal(pull(run, "wheel", true).result, "junk");
  assert.equal(pull(run, "boot", true).result, "junk");
  assert.equal(pull(run, "lump", true).reason, "lesson");
  assert.equal(run.lanterns, LANTERNS);
  assert.equal(pull(run, "slip", true).result, "slip");
  assert.equal(run.slip, true);
  go(run, "dock");
  assert.equal(board(run).result, "home");
  assert.equal(run.ending, "home");
  assert.equal(journal(run).current, null);
  assert.deepEqual(exits(run), []);
});

test("gold makes the pale guest follow, and the boat waits for a dumpling", () => {
  const run = createRun();
  lightBoiler(run);
  go(run, "hall");
  seat(run, "frog", "heat");
  seat(run, "radish", "herb");
  seat(run, "child", "quiet");
  assert.equal(seat(run, "pale", "gold").result, "follow");
  assert.equal(run.paleFollows, true);
  assert.equal(run.bell, false);
  go(run, "tub");
  assert.equal(run.tub.find((item) => item.slip).buried, true);
  assert.equal(pull(run, "slip", true).reason, "buried");
  assert.equal(wash(run).found, true);
  pull(run, "wheel", true);
  pull(run, "boot", true);
  assert.equal(pull(run, "slip", true).result, "slip");
  go(run, "dock");
  assert.equal(board(run).reason, "pale");
  assert.equal(run.ending, null);
  assert.ok(exits(run).includes("kitchen"));
  go(run, "kitchen");
  assert.equal(takeDumpling(run).ok, true);
  assert.equal(takeDumpling(run).ok, false);
  go(run, "dock");
  assert.equal(board(run).result, "home");
});

test("a wrong bath spends a lantern, and the third ends the night", () => {
  const run = createRun();
  lightBoiler(run);
  go(run, "hall");
  assert.equal(seat(run, "frog", "gold").result, "wrong");
  assert.equal(run.lanterns, 2);
  assert.equal(run.guests.find((guest) => guest.id === "frog").seated, null);
  assert.equal(seat(run, "frog", "herb").result, "wrong");
  assert.equal(seat(run, "frog", "quiet").result, "shut");
  assert.equal(run.ending, "shut");
  assert.equal(run.lanterns, 0);
  assert.equal(seat(run, "frog", "heat").ok, false);
  assert.deepEqual(exits(run), []);
});

test("flesh after the lesson spends a lantern and stays in the tub", () => {
  const run = createRun();
  lightBoiler(run);
  seatWell(run);
  go(run, "tub");
  pull(run, "lump", true);
  assert.equal(pull(run, "ridge", true).reason, "flesh");
  assert.equal(run.lanterns, LANTERNS - 1);
  assert.equal(run.tub.find((item) => item.id === "ridge").out, false);
});

test("the dock refuses a missing name", () => {
  const run = createRun();
  lightBoiler(run);
  run.slip = true;
  run.place = "dock";
  run.slip = false;
  assert.equal(board(run).reason, "slip");
  assert.equal(run.ending, null);
});

test("a guest who already sat stays there", () => {
  const run = createRun();
  lightBoiler(run);
  go(run, "hall");
  seat(run, "child", "quiet");
  assert.equal(seat(run, "child", "heat").reason, "seated");
  assert.equal(run.lanterns, LANTERNS);
});

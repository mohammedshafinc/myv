import test from "node:test";
import assert from "node:assert/strict";
import {
  NO_EXCUSES,
  SCAN_STEPS,
  chooseSafePosition,
  getExcuse,
  rectanglesOverlap,
  runCompatibilityScan
} from "../js/logic.js";

test("rectanglesOverlap detects intersecting and separated rectangles", () => {
  const first = { left: 10, top: 10, right: 60, bottom: 60 };
  assert.equal(rectanglesOverlap(first, { left: 40, top: 40, right: 80, bottom: 80 }), true);
  assert.equal(rectanglesOverlap(first, { left: 80, top: 80, right: 100, bottom: 100 }), false);
});

test("chooseSafePosition keeps the button inside viewport margins", () => {
  const position = chooseSafePosition({
    viewportWidth: 390,
    viewportHeight: 844,
    buttonWidth: 120,
    buttonHeight: 52,
    random: () => 0.999,
    margin: 16
  });

  assert.ok(position.left >= 16);
  assert.ok(position.top >= 16);
  assert.ok(position.left + 120 <= 390 - 16);
  assert.ok(position.top + 52 <= 844 - 16);
});

test("chooseSafePosition avoids protected controls", () => {
  const protectedRect = { left: 130, top: 300, right: 270, bottom: 370 };
  const values = [0.5, 0.4, 0, 0];
  let call = 0;
  const position = chooseSafePosition({
    viewportWidth: 400,
    viewportHeight: 700,
    buttonWidth: 100,
    buttonHeight: 50,
    protectedRects: [protectedRect],
    padding: 10,
    random: () => values[call++] ?? 0,
    margin: 10
  });
  const resultRect = {
    left: position.left,
    top: position.top,
    right: position.left + 100,
    bottom: position.top + 50
  };

  assert.equal(rectanglesOverlap(resultRect, protectedRect, 10), false);
});

test("chooseSafePosition remains bounded on a very small viewport", () => {
  const position = chooseSafePosition({
    viewportWidth: 280,
    viewportHeight: 320,
    buttonWidth: 180,
    buttonHeight: 60,
    random: () => 0.5,
    margin: 10
  });

  assert.deepEqual(position, { left: 50, top: 130 });
});

test("getExcuse cycles through all funny labels", () => {
  assert.equal(getExcuse(1), NO_EXCUSES[0]);
  assert.equal(getExcuse(NO_EXCUSES.length + 1), NO_EXCUSES[0]);
  assert.equal(getExcuse(0), NO_EXCUSES[0]);
});

test("compatibility scan steps increase and finish at 100 percent", () => {
  const progress = SCAN_STEPS.map((step) => step.progress);
  assert.equal(progress.at(-1), 100);
  assert.ok(progress.every((value, index) => index === 0 || value > progress[index - 1]));
  assert.ok(SCAN_STEPS.some((step) => step.progress === 99));
});

test("runCompatibilityScan emits every step in order", async () => {
  const emitted = [];
  const waits = [];
  const finalStep = await runCompatibilityScan({
    onStep: (step) => emitted.push(step.progress),
    wait: async (duration) => waits.push(duration)
  });

  assert.deepEqual(emitted, SCAN_STEPS.map((step) => step.progress));
  assert.deepEqual(waits, SCAN_STEPS.map((step) => step.delay));
  assert.equal(finalStep.progress, 100);
});

test("runCompatibilityScan requires an update callback", async () => {
  await assert.rejects(() => runCompatibilityScan({}), TypeError);
});

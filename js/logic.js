export const NO_EXCUSES = Object.freeze([
  "Nice try! 😄",
  "Too slow!",
  "No is unavailable",
  "This button votes Yes",
  "Catch me if you can!",
  "Wrong button, Hiba!"
]);

export const SCAN_STEPS = Object.freeze([
  { progress: 12, status: "Reading the stars...", detail: "The stars are already blushing.", delay: 650 },
  { progress: 31, status: "Checking cuteness levels...", detail: "Warning: maximum cuteness detected.", delay: 800 },
  { progress: 54, status: "Calculating smile compatibility...", detail: "Shafin's day gets 100% brighter.", delay: 800 },
  { progress: 76, status: "Measuring hug potential...", detail: "Results look extremely cozy.", delay: 850 },
  { progress: 99, status: "Finalizing the answer...", detail: "Wait... this match is almost too perfect.", delay: 1200 },
  { progress: 100, status: "Perfect match confirmed!", detail: "Hiba + Shafin = Valentine destiny ❤️", delay: 650 }
]);

export function rectanglesOverlap(first, second, padding = 0) {
  return !(
    first.right + padding <= second.left ||
    first.left >= second.right + padding ||
    first.bottom + padding <= second.top ||
    first.top >= second.bottom + padding
  );
}

function makeRect(left, top, width, height) {
  return {
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height
  };
}

export function chooseSafePosition({
  viewportWidth,
  viewportHeight,
  buttonWidth,
  buttonHeight,
  protectedRects = [],
  margin = 16,
  padding = 14,
  attempts = 48,
  random = Math.random
}) {
  const safeWidth = Math.max(1, viewportWidth - buttonWidth - margin * 2);
  const safeHeight = Math.max(1, viewportHeight - buttonHeight - margin * 2);

  const candidateAt = (xRatio, yRatio) => {
    const left = Math.min(
      Math.max(margin, margin + safeWidth * xRatio),
      Math.max(margin, viewportWidth - buttonWidth - margin)
    );
    const top = Math.min(
      Math.max(margin, margin + safeHeight * yRatio),
      Math.max(margin, viewportHeight - buttonHeight - margin)
    );
    return makeRect(Math.round(left), Math.round(top), buttonWidth, buttonHeight);
  };

  const isSafe = (candidate) => protectedRects.every(
    (protectedRect) => !rectanglesOverlap(candidate, protectedRect, padding)
  );

  for (let index = 0; index < attempts; index += 1) {
    const candidate = candidateAt(random(), random());
    if (isSafe(candidate)) {
      return { left: candidate.left, top: candidate.top };
    }
  }

  const fallbackPoints = [
    [0, 0], [1, 0], [0, 1], [1, 1],
    [0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5], [0.5, 0.5]
  ];
  const fallback = fallbackPoints.map(([x, y]) => candidateAt(x, y)).find(isSafe)
    ?? candidateAt(0.5, 0.5);

  return { left: fallback.left, top: fallback.top };
}

export function getExcuse(attemptNumber) {
  if (!Number.isFinite(attemptNumber) || attemptNumber < 1) {
    return NO_EXCUSES[0];
  }
  return NO_EXCUSES[(attemptNumber - 1) % NO_EXCUSES.length];
}

export async function runCompatibilityScan({
  steps = SCAN_STEPS,
  onStep,
  wait = (duration) => new Promise((resolve) => setTimeout(resolve, duration))
}) {
  if (typeof onStep !== "function") {
    throw new TypeError("runCompatibilityScan requires an onStep callback");
  }

  for (const step of steps) {
    onStep(step);
    await wait(step.delay);
  }

  return steps.at(-1);
}

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
const app = await readFile(new URL("../js/app.js", import.meta.url), "utf8");

test("page contains the proposal and both semantic buttons", () => {
  assert.match(html, /Hiba,[\s\S]*will you be my Valentine\?/);
  assert.match(html, /id="yesButton"[^>]*type="button"/);
  assert.match(html, /id="noButton"[^>]*type="button"/);
  assert.match(html, /Shafin/);
});

test("page is configured for responsive devices and module JavaScript", () => {
  assert.match(html, /name="viewport" content="width=device-width, initial-scale=1"/);
  assert.match(html, /type="module" src="\.\/js\/app\.js"/);
  assert.match(css, /@media \(max-width: 520px\)/);
});

test("all dynamic screens expose appropriate accessible status", () => {
  assert.match(html, /id="noMessage" aria-live="polite"/);
  assert.match(html, /role="progressbar"/);
  assert.match(html, /aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"/);
  assert.match(html, /id="celebrationScreen"[\s\S]*hidden/);
});

test("page includes the approved romantic note", () => {
  assert.match(html, /Dear Hiba,/);
  assert.match(html, /you are the person I choose, today and every day/);
  assert.match(html, /Happy Valentine’s Day, my cutest Hiba!/);
  assert.match(html, /With all my love/);
});

test("styles honor reduced-motion preferences", () => {
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /\.confetti\s*\{\s*display: none;/);
});

test("escaping button moves to the page layer before using fixed coordinates", () => {
  const appendIndex = app.indexOf("document.body.append(noButton)");
  const horizontalPositionIndex = app.indexOf("noButton.style.left");
  const verticalPositionIndex = app.indexOf("noButton.style.top");

  assert.ok(appendIndex >= 0, "No button should be moved outside the clipped panel");
  assert.ok(appendIndex < horizontalPositionIndex);
  assert.ok(appendIndex < verticalPositionIndex);
  assert.match(css, /\.button-no\.is-escaping[\s\S]*position: fixed;/);
  assert.match(css, /max-width: calc\(100vw - 20px\)/);
});

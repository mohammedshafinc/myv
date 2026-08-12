import {
  chooseSafePosition,
  getExcuse,
  runCompatibilityScan
} from "./logic.js";

const proposalScreen = document.querySelector("#proposalScreen");
const scanScreen = document.querySelector("#scanScreen");
const celebrationScreen = document.querySelector("#celebrationScreen");
const yesButton = document.querySelector("#yesButton");
const noButton = document.querySelector("#noButton");
const noMessage = document.querySelector("#noMessage");
const progressTrack = document.querySelector("#progressTrack");
const progressFill = document.querySelector("#progressFill");
const progressNumber = document.querySelector("#progressNumber");
const scanStatus = document.querySelector("#scanStatus");
const scanDetail = document.querySelector("#scanDetail");
const confetti = document.querySelector("#confetti");

let noAttempts = 0;
let noIsEscaping = false;
let scanHasStarted = false;

function protectedAreas() {
  return [
    yesButton.getBoundingClientRect(),
    document.querySelector("#proposalTitle").getBoundingClientRect()
  ];
}

function moveNoButton() {
  if (scanHasStarted) return;

  noAttempts += 1;
  const label = getExcuse(noAttempts);

  // A fixed element inside the blurred panel is positioned relative to that
  // panel and clipped by its overflow. Move it to the page layer first so
  // viewport coordinates keep it visible everywhere on screen.
  if (!noIsEscaping) {
    noButton.classList.add("is-escaping");
    document.body.append(noButton);
    noIsEscaping = true;
  }

  noButton.textContent = label;
  const buttonRect = noButton.getBoundingClientRect();
  const position = chooseSafePosition({
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    buttonWidth: buttonRect.width,
    buttonHeight: buttonRect.height,
    protectedRects: protectedAreas(),
    margin: window.innerWidth < 420 ? 10 : 18,
    padding: 18
  });

  noButton.style.left = `${position.left}px`;
  noButton.style.top = `${position.top}px`;
  noMessage.textContent = `The “No” button says: ${label}`;
}

noButton.addEventListener("pointerenter", (event) => {
  if (event.pointerType === "mouse" || event.pointerType === "pen") {
    moveNoButton();
  }
});

noButton.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  moveNoButton();
});

noButton.addEventListener("click", (event) => {
  event.preventDefault();
  moveNoButton();
});

window.addEventListener("resize", () => {
  if (noIsEscaping && !scanHasStarted) {
    moveNoButton();
  }
});

function showScreen(screenToShow) {
  [proposalScreen, scanScreen, celebrationScreen].forEach((screen) => {
    screen.hidden = screen !== screenToShow;
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateScan(step) {
  progressFill.style.width = `${step.progress}%`;
  progressNumber.textContent = String(step.progress);
  progressTrack.setAttribute("aria-valuenow", String(step.progress));
  scanStatus.textContent = step.status;
  scanDetail.textContent = step.detail;
}

function launchConfetti() {
  const colors = ["#e94f87", "#9f2b68", "#ffb3ce", "#b38cff", "#ffd166", "#ffffff"];
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < 54; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.setProperty("--x", `${Math.random() * 100}%`);
    piece.style.setProperty("--size", `${6 + Math.random() * 7}px`);
    piece.style.setProperty("--color", colors[index % colors.length]);
    piece.style.setProperty("--duration", `${2.8 + Math.random() * 2}s`);
    piece.style.setProperty("--delay", `${Math.random() * 0.9}s`);
    piece.style.setProperty("--drift", `${-90 + Math.random() * 180}px`);
    piece.style.setProperty("--spin", `${360 + Math.random() * 900}deg`);
    fragment.append(piece);
  }

  confetti.replaceChildren(fragment);
  window.setTimeout(() => confetti.replaceChildren(), 6000);
}

async function acceptProposal() {
  if (scanHasStarted) return;
  scanHasStarted = true;
  yesButton.disabled = true;
  noButton.hidden = true;
  noButton.classList.remove("is-escaping");
  showScreen(scanScreen);

  await runCompatibilityScan({ onStep: updateScan });

  showScreen(celebrationScreen);
  launchConfetti();
  celebrationScreen.focus({ preventScroll: true });
}

yesButton.addEventListener("click", acceptProposal);

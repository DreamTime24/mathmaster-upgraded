import { computeDifficulty, getConfigByAge } from "./difficultyAI.js";
import { mmPlaySound } from "./sound.js";

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export const game = {
  running: false,
  paused: false,
  age: 12,
  config: null,
  mode: "round",
  totalQuestions: 10,
  timeLimitSec: null,
  timeLeftSec: null,
  score: 0,
  streak: 0,
  level: 1,
  asked: 0,
  correct: 0,
  current: null,
  timerId: null,
  hintsLeft: 3,
  skipsLeft: 2,
};

function pickOperator(weights) {
  const entries = Object.entries(weights);
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = Math.random() * total;
  for (const [op, w] of entries) {
    r -= w;
    if (r <= 0) return op;
  }
  return entries[0][0];
}

function generateOptions(correct, op, level) {
  const opts = new Set([correct]);
  const baseOffset =
    op === "×" ? 2 + Math.floor(level * 0.8) :
    op === "÷" ? 1 + Math.floor(level * 0.5) :
    1 + Math.floor(level * 0.3);

  while (opts.size < 4) {
    const sign = Math.random() < 0.5 ? -1 : 1;
    const jitter = randInt(1, baseOffset + randInt(0, baseOffset));
    let candidate = correct + sign * jitter;
    if (op === "÷" && candidate <= 0) candidate = correct + randInt(1, 3);
    if (!Number.isFinite(candidate)) continue;
    opts.add(candidate);
  }
  return shuffle([...opts]);
}

function generateQuestion() {
  const { dynMin, dynMax, weights, effLevel } = computeDifficulty(game);
  const op = pickOperator(weights);

  let a, b, answer, text;

  if (op === "+") {
    a = randInt(dynMin, dynMax);
    b = randInt(dynMin, dynMax);
    answer = a + b;
    text = `${a} + ${b} = ?`;
  } else if (op === "-") {
    a = randInt(dynMin, dynMax);
    b = randInt(dynMin, dynMax);
    answer = a - b;
    text = `${a} − ${b} = ?`;
  } else if (op === "×") {
    const cap = Math.min(20 + effLevel * 2, 60);
    a = randInt(0, cap);
    b = randInt(0, cap);
    answer = a * b;
    text = `${a} × ${b} = ?`;
  } else {
    const cap = Math.min(20 + effLevel * 2, 80);
    b = randInt(1, Math.max(2, Math.floor(cap / 4)));
    answer = randInt(1, Math.max(3, Math.floor(cap / 3)));
    a = b * answer;
    text = `${a} ÷ ${b} = ?`;
  }

  const options = generateOptions(answer, op, effLevel);
  return { a, b, op, answer, text, options };
}

// DOM Helpers
const UI = {
  question: () => document.getElementById("question"),
  options: () => document.getElementById("options"),
  score: () => document.getElementById("score"),
  streak: () => document.getElementById("streak"),
  timer: () => document.getElementById("timer"),
  difficultyTag: () => document.getElementById("difficultyTag"),
  questionCount: () => document.getElementById("questionCount"),
  progressFill: () => document.getElementById("progressFill"),
  progressLabel: () => document.getElementById("progressLabel"),
  info: () => document.getElementById("info"),
  playerLevel: () => document.getElementById("playerLevel"),
  hintLeft: () => document.getElementById("hintLeft"),
  skipLeft: () => document.getElementById("skipLeft"),
};

export function startGame(age) {
  game.age = Number(age) || 12;
  game.config = getConfigByAge(game.age);
  game.mode = "round";
  game.totalQuestions = game.config.roundQuestions;
  game.timeLimitSec = game.config.timeLimitSec ?? null;
  game.timeLeftSec = game.config.timed ? game.timeLimitSec : null;

  game.running = true;
  game.paused = false;
  game.score = 0;
  game.streak = 0;
  game.level = 1;
  game.asked = 0;
  game.correct = 0;
  game.current = null;
  game.hintsLeft = 3;
  game.skipsLeft = 2;

  if (game.timerId) clearInterval(game.timerId);
  if (game.config.timed) {
    game.timerId = setInterval(() => {
      if (!game.running || game.paused) return;
      game.timeLeftSec--;
      renderHUD();
      if (game.timeLeftSec <= 0) {
        onTimesUp();
      }
    }, 1000);
  }

  renderHUD();
  nextQuestion();
}

function nextQuestion() {
  if (!game.running) return;
  if (game.mode === "round" && game.asked >= game.totalQuestions) {
    endGame("Completed ✅");
    return;
  }
  const q = generateQuestion();
  game.current = q;
  game.asked++;
  renderQuestion(q);
  renderHUD();
}

function renderQuestion(q) {
  UI.question().textContent = q.text;
  const container = UI.options();
  container.innerHTML = "";
  q.options.forEach((value) => {
    const btn = document.createElement("button");
    btn.textContent = value;
    btn.addEventListener("click", () => handleAnswer(value, btn));
    container.appendChild(btn);
  });
}

function renderHUD() {
  const { timed } = game.config;
  const acc = game.asked > 0 ? Math.round((game.correct / game.asked) * 100) : 100;

  UI.score().textContent = game.score;
  UI.streak().textContent = game.streak;
  UI.timer().textContent = timed ? fmtTime(Math.max(0, game.timeLeftSec)) : "∞";

  const { label, effLevel } = computeDifficulty(game);
  UI.difficultyTag().textContent = label;
  UI.questionCount().textContent = `Question ${game.asked}/${game.totalQuestions}`;
  UI.progressLabel().textContent = `${game.asked}/${game.totalQuestions}`;
  const ratio = Math.min(1, game.asked / game.totalQuestions);
  UI.progressFill().style.width = `${ratio * 100}%`;

  UI.playerLevel().textContent = `Level ${Math.max(1, Math.floor(effLevel))}`;
  UI.hintLeft().textContent = game.hintsLeft;
  UI.skipLeft().textContent = game.skipsLeft;

  UI.info().textContent = `Accuracy: ${acc}%`;
}

function handleAnswer(selected, btn) {
  if (!game.running || game.paused) return;
  const correct = game.current.answer;

  const optionButtons = Array.from(UI.options().querySelectorAll("button"));
  optionButtons.forEach((b) => (b.disabled = true));

  if (selected === correct) {
    game.correct++;
    game.streak++;
    game.score += 10 + Math.min(50, game.streak * 2);
    btn.classList.add("mm-opt-correct");
    mmPlaySound("correct");
  } else {
    game.streak = 0;
    game.score = Math.max(0, game.score - 5);
    btn.classList.add("mm-opt-wrong");
    const correctBtn = optionButtons.find((b) => Number(b.textContent) === correct);
    if (correctBtn) correctBtn.classList.add("mm-opt-correct");
    mmPlaySound("wrong");
  }

  if (game.correct % game.config.levelUpEvery === 0) {
    game.level = Math.min(game.config.maxLevel, game.level + 1);
    mmPlaySound("levelup");
  }

  renderHUD();

  setTimeout(() => {
    optionButtons.forEach((b) => (b.disabled = false));
    UI.info().textContent = "";
    nextQuestion();
  }, 750);
}

function onTimesUp() {
  endGame("Time Up ⏳");
}

export function endGame(reason) {
  game.running = false;
  if (game.timerId) clearInterval(game.timerId);
  const acc = game.asked ? Math.round((game.correct / game.asked) * 100) : 0;
  UI.info().textContent = `${reason} | Score: ${game.score} | Accuracy: ${acc}%`;
}

export function togglePause() {
  if (!game.running) return;
  game.paused = !game.paused;
  UI.info().textContent = game.paused ? "Paused ⏸️" : "Resumed ▶️";
  mmPlaySound("click");
  setTimeout(() => {
    if (!game.paused) UI.info().textContent = "";
  }, 800);
}

export function useHint() {
  if (!game.running || game.paused) return;
  if (game.hintsLeft <= 0) return;
  game.hintsLeft--;
  const correct = game.current.answer;
  const buttons = Array.from(UI.options().querySelectorAll("button"));
  const wrongButtons = buttons.filter((b) => Number(b.textContent) !== correct);
  // hide up to two wrong buttons
  wrongButtons.slice(0, 2).forEach((b) => (b.disabled = true));
  UI.info().textContent = "Hint used";
  mmPlaySound("click");
  renderHUD();
}

export function skipQuestion() {
  if (!game.running || game.paused) return;
  if (game.skipsLeft <= 0) return;
  game.skipsLeft--;
  UI.info().textContent = "Skipped";
  mmPlaySound("click");
  renderHUD();
  setTimeout(() => {
    UI.info().textContent = "";
    nextQuestion();
  }, 350);
}
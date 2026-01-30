// Difficulty engine: computes ranges, operators, and difficulty labels
export function getConfigByAge(age) {
  age = Math.max(5, Math.min(30, Number(age) || 10));

  const timed = age >= 10;
  const timeLimitSec = timed ? Math.min(900, 300 + (age - 10) * 20) : null;

  let q = 10;
  if (age <= 7) q = 10;
  else if (age <= 10) q = 15;
  else if (age <= 14) q = 20;
  else if (age <= 18) q = 25;
  else q = 40;

  const tier =
    age <= 7 ? 1 :
    age <= 10 ? 2 :
    age <= 14 ? 3 :
    age <= 18 ? 4 : 5;

  const opsByTier = {
    1: ["+"],
    2: ["+", "-"],
    3: ["+", "-", "×"],
    4: ["+", "-", "×", "÷"],
    5: ["+", "-", "×", "÷"],
  };

  const rangeByTier = {
    1: { min: 0, max: 10 },
    2: { min: 0, max: 20 },
    3: { min: 0, max: 50 },
    4: { min: -20, max: 80 },
    5: { min: -50, max: 150 },
  };

  return {
    tier,
    ops: opsByTier[tier],
    range: rangeByTier[tier],
    roundQuestions: q,
    timeLimitSec,
    timed,
    targetAccuracy: 0.75,
    levelUpEvery: 5,
    maxLevel: 25,
  };
}

export function computeDifficulty(game) {
  const { range, ops, tier, maxLevel, targetAccuracy } = game.config;
  const accuracy = game.asked > 0 ? (game.correct / game.asked) : 1;
  const pressure = accuracy < targetAccuracy ? -1 : 1;
  const streakBoost = Math.min(5, Math.floor(game.streak / 3));
  const effLevel = Math.max(1, Math.min(maxLevel, game.level + streakBoost + pressure));

  const spanBase = range.max - range.min;
  const span = Math.floor(spanBase * (1 + effLevel * 0.08 + tier * 0.03));
  const center = Math.floor((range.max + range.min) / 2);

  const dynMin = center - Math.floor(span / 2);
  const dynMax = center + Math.floor(span / 2);

  const weights = {};
  ops.forEach((op) => (weights[op] = 1));
  if (ops.includes("×")) weights["×"] += Math.floor(effLevel / 3);
  if (ops.includes("÷")) weights["÷"] += Math.floor(effLevel / 4);
  if (ops.includes("-")) weights["-"] += Math.floor(effLevel / 6);

  let label = "Easy";
  if (effLevel >= 6) label = "Medium";
  if (effLevel >= 12) label = "Hard";
  if (effLevel >= 18) label = "Insane";

  return { dynMin, dynMax, weights, effLevel, accuracy, label };
}
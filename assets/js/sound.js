const soundsEnabledKey = "mm-sound-enabled";

let soundsEnabled = localStorage.getItem(soundsEnabledKey);
if (soundsEnabled === null) soundsEnabled = "1";

const soundBank = {
  click: new Audio("assets/sounds/click.wav"),
  correct: new Audio("assets/sounds/correct.wav"),
  wrong: new Audio("assets/sounds/wrong.wav"),
  levelup: new Audio("assets/sounds/levelup.wav"),
};

Object.values(soundBank).forEach((a) => {
  a.preload = "auto";
  a.volume = 0.7;
});

export function mmPlaySound(id) {
  if (soundsEnabled !== "1") return;
  const audio = soundBank[id];
  if (!audio) return;
  try {
    audio.currentTime = 0;
    audio.play();
  } catch {
    // ignore autoplay errors
  }
}

export function mmToggleSound() {
  soundsEnabled = soundsEnabled === "1" ? "0" : "1";
  localStorage.setItem(soundsEnabledKey, soundsEnabled);
  const toggle = document.getElementById("soundToggle");
  if (toggle) {
    const icon = toggle.querySelector(".mm-control-icon");
    if (icon) icon.textContent = soundsEnabled === "1" ? "🔊" : "🔈";
  }
}

export function mmInitSound() {
  const toggle = document.getElementById("soundToggle");
  if (toggle) {
    const icon = toggle.querySelector(".mm-control-icon");
    if (icon) icon.textContent = soundsEnabled === "1" ? "🔊" : "🔈";
  }
}
import { mmSetLanguage, mmGetLanguage, applyLanguage } from "./lang.js";
import { mmInitTheme, mmToggleTheme } from "./theme.js";
import { mmInitSound, mmToggleSound, mmPlaySound } from "./sound.js";
import { startGame, togglePause, useHint, skipQuestion } from "./gameEngine.js";

function selectView(name) {
  document.querySelectorAll(".mm-view").forEach((v) => v.classList.remove("mm-view-active"));
  const tgt = document.getElementById(`view-${name}`);
  if (tgt) tgt.classList.add("mm-view-active");

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    if (btn.classList.contains("mm-nav-link")) {
      btn.classList.toggle("mm-nav-active", btn.getAttribute("data-nav") === name);
    }
  });
}

function initNav() {
  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.getAttribute("data-nav");
      selectView(view);
      mmPlaySound("click");
      if (view === "play") {
        const storedAge = localStorage.getItem("mm-age") || "12";
        startGame(storedAge);
      }
    });
  });

  const playNow = document.getElementById("playNowBtn");
  if (playNow) {
    playNow.addEventListener("click", () => {
      selectView("play");
      mmPlaySound("click");
      const storedAge = localStorage.getItem("mm-age") || "12";
      startGame(storedAge);
    });
  }
}

function initControls() {
  const langToggle = document.getElementById("langToggle");
  if (langToggle) {
    langToggle.addEventListener("click", () => {
      const next = mmGetLanguage() === "en" ? "bn" : "en";
      mmSetLanguage(next);
      mmPlaySound("click");
    });
  }

  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      mmToggleTheme();
      mmPlaySound("click");
    });
  }

  const soundToggle = document.getElementById("soundToggle");
  if (soundToggle) {
    soundToggle.addEventListener("click", () => {
      mmToggleSound();
      mmPlaySound("click");
    });
  }

  const pauseBtn = document.getElementById("pauseBtn");
  if (pauseBtn) pauseBtn.addEventListener("click", () => togglePause());

  const hintBtn = document.getElementById("hintBtn");
  if (hintBtn) hintBtn.addEventListener("click", () => useHint());

  const skipBtn = document.getElementById("skipBtn");
  if (skipBtn) skipBtn.addEventListener("click", () => skipQuestion());
}

function initPlayer() {
  const nameEl = document.getElementById("playerName");
  const avatarEl = document.getElementById("playerAvatar");
  const storedName = localStorage.getItem("mm-player-name") || "Guest";

  if (nameEl) {
    nameEl.textContent = storedName;
    nameEl.addEventListener("click", () => {
      const next = prompt("Player name:", storedName);
      if (next && next.trim()) {
        localStorage.setItem("mm-player-name", next.trim());
        nameEl.textContent = next.trim();
        if (avatarEl) avatarEl.textContent = next.trim()[0].toUpperCase();
      }
    });
  }
  if (avatarEl) {
    avatarEl.textContent = storedName[0].toUpperCase();
  }
}

window.addEventListener("DOMContentLoaded", () => {
  mmInitTheme();
  applyLanguage();
  mmInitSound();
  initNav();
  initControls();
  initPlayer();
  selectView("home");
});
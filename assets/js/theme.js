let currentTheme = localStorage.getItem("mm-theme") || "default";

export function mmSetTheme(theme) {
  currentTheme = theme;
  localStorage.setItem("mm-theme", theme);
  document.documentElement.setAttribute("data-theme", theme);
}

export function mmToggleTheme() {
  const next = currentTheme === "default" ? "dark" : "default";
  mmSetTheme(next);
}

export function mmInitTheme() {
  mmSetTheme(currentTheme);
}
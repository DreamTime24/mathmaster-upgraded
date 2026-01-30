// Simple in-memory i18n engine
const MM_LANG = {
  en: {
    nav_home: "Home",
    nav_play: "Play",
    nav_leaderboard: "Leaderboard",
    nav_profile: "Profile",
    btn_login: "Log In",
    btn_signup: "Sign Up",
    hero_master: "Master",
    hero_math: "Mathematics",
    hero_sub: "Challenge your brain with timed math problems. Compete with players worldwide and climb the leaderboard!",
    btn_play_now: "Play Now",
    btn_how_to: "How to Play",
    tag_kid_friendly: "Kid & Teen Friendly",
    tag_multi_lang: "Multi‑Language",
    tag_adaptive: "Adaptive Difficulty",
    stat_players: "Players",
    stat_questions: "Questions Solved",
    stat_countries: "Countries",
    why_title: "Why Choose MathMaster?",
    why_brain_title: "Brain Training",
    why_brain_desc: "Improve your mental math skills with adaptive difficulty levels.",
    why_global_title: "Global Competition",
    why_global_desc: "Compete with players worldwide on our real‑time leaderboard.",
    why_track_title: "Track Progress",
    why_track_desc: "Monitor your improvement with detailed statistics and achievements.",
    metric_score: "Score",
    metric_time: "Time",
    metric_streak: "Streak",
    btn_pause: "Pause",
    btn_hint: "Hint",
    btn_skip: "Skip",
    label_progress: "Progress",
    lb_title: "Leaderboard (Coming Soon)",
    lb_desc: "Global rankings, friends, and weekly challenges.",
    profile_title: "Profile (Coming Soon)",
    profile_desc: "Customize your avatar, name, and track long‑term stats.",
    footer_tagline: "Train your brain, compete with friends, and become a math master!",
    footer_links: "Quick Links",
    footer_contact: "Contact",
  },
  bn: {
    nav_home: "হোম",
    nav_play: "খেলা শুরু",
    nav_leaderboard: "লিডারবোর্ড",
    nav_profile: "প্রোফাইল",
    btn_login: "লগইন",
    btn_signup: "সাইন আপ",
    hero_master: "মাস্টার",
    hero_math: "ম্যাথ",
    hero_sub: "টাইমড ম্যাথ প্রব্লেমের মাধ্যমে ব্রেইনকে চ্যালেঞ্জ করুন, আর বিশ্বজুড়ে প্লেয়ারদের সাথে লিডারবোর্ডে কম্পিট করুন।",
    btn_play_now: "এখনই খেলুন",
    btn_how_to: "কিভাবে খেলবেন",
    tag_kid_friendly: "কিড ও টিন ফ্রেন্ডলি",
    tag_multi_lang: "মাল্টি‑ল্যাঙ্গুয়েজ",
    tag_adaptive: "অ্যাডাপটিভ ডিফিকাল্টি",
    stat_players: "প্লেয়ার",
    stat_questions: "সল্ভড প্রশ্ন",
    stat_countries: "দেশ",
    why_title: "কেন MathMaster ব্যবহার করবেন?",
    why_brain_title: "ব্রেইন ট্রেনিং",
    why_brain_desc: "অ্যাডাপটিভ ডিফিকাল্টির মাধ্যমে দ্রুত মানসিক গাণিতিক দক্ষতা বাড়ান।",
    why_global_title: "গ্লোবাল কম্পিটিশন",
    why_global_desc: "রিয়েল‑টাইম লিডারবোর্ডে সারা বিশ্বের প্লেয়ারদের সাথে কম্পিট করুন।",
    why_track_title: "প্রগ্রেস ট্র্যাকিং",
    why_track_desc: "ডিটেইল স্ট্যাটস ও অ্যাচিভমেন্ট দিয়ে নিজের প্রগ্রেস সহজে বুঝুন।",
    metric_score: "স্কোর",
    metric_time: "সময়",
    metric_streak: "স্ট্রিক",
    btn_pause: "পজ",
    btn_hint: "হিন্ট",
    btn_skip: "স্কিপ",
    label_progress: "প্রগ্রেস",
    lb_title: "লিডারবোর্ড (শীঘ্রই আসছে)",
    lb_desc: "গ্লোবাল র‌্যাংকিং, ফ্রেন্ড লিস্ট ও উইকলি চ্যালেঞ্জ।",
    profile_title: "প্রোফাইল (শীঘ্রই আসছে)",
    profile_desc: "অ্যাভাটার কাস্টমাইজ, নাম সেট আর লং‑টার্ম স্ট্যাট ট্র্যাক করুন।",
    footer_tagline: "ব্রেইন ট্রেন করুন, বন্ধুদের সাথে কম্পিট করুন, আর হয়ে উঠুন ম্যাথ মাস্টার!",
    footer_links: "কুইক লিঙ্কস",
    footer_contact: "কন্ট্যাক্ট",
  },
};

let currentLang = localStorage.getItem("mm-lang") || "bn";

export function mmSetLanguage(lang) {
  if (!MM_LANG[lang]) return;
  currentLang = lang;
  localStorage.setItem("mm-lang", lang);
  applyLanguage();
}

export function mmGetLanguage() {
  return currentLang;
}

export function mmTranslate(key) {
  return (MM_LANG[currentLang] && MM_LANG[currentLang][key]) ||
         (MM_LANG.en && MM_LANG.en[key]) ||
         key;
}

export function applyLanguage() {
  document.documentElement.lang = currentLang === "bn" ? "bn" : "en";
  const nodes = document.querySelectorAll("[data-i18n]");
  nodes.forEach((el) => {
    const key = el.getAttribute("data-i18n");
    el.textContent = mmTranslate(key);
  });

  const toggle = document.getElementById("langToggle");
  if (toggle) {
    const label = toggle.querySelector(".mm-control-label");
    if (label) label.textContent = currentLang.toUpperCase();
  }
}
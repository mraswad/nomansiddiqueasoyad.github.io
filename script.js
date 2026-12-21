const body = document.body;
const themeButton = document.getElementById("theme-toggle");
const languageButton = document.getElementById("language-toggle");
const menuButton = document.getElementById("menu-toggle");
const nav = document.getElementById("nav-links");

function applyTheme(theme) {
  body.classList.toggle("light", theme === "light");
  themeButton.textContent = theme === "light" ? "☀" : "☾";
  themeButton.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
}
const savedTheme = localStorage.getItem("noman-theme");
applyTheme(savedTheme || "dark");
themeButton.addEventListener("click", () => {
  const next = body.classList.contains("light") ? "dark" : "light";
  applyTheme(next);
  localStorage.setItem("noman-theme", next);
});

let currentLanguage = localStorage.getItem("noman-language") || "en";
function applyLanguage(language) {
  currentLanguage = language;
  body.classList.toggle("bn", language === "bn");
  document.documentElement.lang = language;
  document.querySelectorAll("[data-en][data-bn]").forEach(el => {
    el.innerHTML = el.dataset[language];
  });
  languageButton.textContent = language === "bn" ? "EN" : "বাং";
  languageButton.setAttribute("aria-label", language === "bn" ? "Switch to English" : "বাংলায় পরিবর্তন করুন");
}
applyLanguage(currentLanguage);
languageButton.addEventListener("click", () => {
  const next = currentLanguage === "en" ? "bn" : "en";
  applyLanguage(next);
  localStorage.setItem("noman-language", next);
});

menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "×" : "☰";
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.textContent = "☰";
}));

const progress = document.getElementById("scroll-progress");
function updateScrollProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
}
window.addEventListener("scroll", updateScrollProgress, { passive: true });
updateScrollProgress();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealItems = document.querySelectorAll(".reveal");
if (reduceMotion) {
  revealItems.forEach(el => el.classList.add("visible"));
} else {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  revealItems.forEach((el, index) => {
    el.style.transitionDelay = `${Math.min(index % 4, 3) * 85}ms`;
    observer.observe(el);
  });
}

const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-links a");
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
    }
  });
}, { rootMargin: "-35% 0px -55% 0px" });
sections.forEach(section => sectionObserver.observe(section));

const labContent = {
  engine: { icon: "⚙", title: "Engine basics", text: "An engine converts energy from fuel into mechanical power. Learning the four-stroke cycle is a useful starting point for understanding many petrol engines." },
  brakes: { icon: "◉", title: "Brake system basics", text: "A vehicle braking system slows or stops the wheels. Many cars use hydraulic brakes, where brake fluid transfers force from the pedal to the brake mechanism." },
  transmission: { icon: "↔", title: "Transmission basics", text: "The transmission transfers engine power to the driven wheels and helps provide a suitable speed and torque range for different driving conditions." }
};
document.querySelectorAll(".lab-tab").forEach(tab => tab.addEventListener("click", () => {
  document.querySelectorAll(".lab-tab").forEach(item => item.classList.remove("active"));
  tab.classList.add("active");
  const topic = labContent[tab.dataset.topic];
  document.getElementById("lab-icon").textContent = topic.icon;
  document.getElementById("lab-title").textContent = topic.title;
  document.getElementById("lab-text").textContent = topic.text;
}));

const assistantPanel = document.getElementById("assistant-panel");
const assistantLauncher = document.getElementById("assistant-launcher");
function toggleAssistant(open) {
  assistantPanel.classList.toggle("open", open);
  assistantPanel.setAttribute("aria-hidden", String(!open));
}
assistantLauncher.addEventListener("click", () => toggleAssistant(!assistantPanel.classList.contains("open")));
document.getElementById("assistant-close").addEventListener("click", () => toggleAssistant(false));
document.querySelectorAll(".assistant-questions button").forEach(button => button.addEventListener("click", () => {
  document.getElementById("assistant-answer").textContent = button.dataset.answer;
}));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") toggleAssistant(false);
});
document.getElementById("year").textContent = new Date().getFullYear();

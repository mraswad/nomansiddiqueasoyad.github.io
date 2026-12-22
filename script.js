const body = document.body;
const themeButton = document.getElementById("theme-toggle");
const languageButton = document.getElementById("language-toggle");
const menuButton = document.getElementById("menu-toggle");
const nav = document.getElementById("nav-links");

function applyTheme(theme) {
  body.classList.toggle("light", theme === "light");
  themeButton.textContent = theme === "light" ? "☀" : "☾";
  themeButton.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
  const themeMeta=document.querySelector('meta[name="theme-color"]');
  if(themeMeta)themeMeta.setAttribute("content",theme==="light"?"#f4f7f8":"#0b0f14");
}
function readPreference(key, fallback) {
  try { return localStorage.getItem(key) || fallback; } catch (_) { return fallback; }
}
function savePreference(key, value) {
  try { localStorage.setItem(key, value); } catch (_) { /* Storage can be unavailable in private/restricted contexts. */ }
}
const savedTheme = readPreference("noman-theme", "dark");
applyTheme(savedTheme);
themeButton.addEventListener("click", () => {
  const next = body.classList.contains("light") ? "dark" : "light";
  applyTheme(next);
  savePreference("noman-theme", next);
});

let currentLanguage = readPreference("noman-language", "en") === "bn" ? "bn" : "en";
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
  savePreference("noman-language", next);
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
} else if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  revealItems.forEach((el, index) => {
    el.style.transitionDelay = `${Math.min(index % 4, 3) * 55}ms`;
    observer.observe(el);
  });
} else {
  revealItems.forEach(el => el.classList.add("visible"));
}

const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-links a");
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && [...navLinks].some(link => link.getAttribute("href") === `#${entry.target.id}`)) {
        navLinks.forEach(link => {
          const active = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("active", active);
          if (active) link.setAttribute("aria-current", "location"); else link.removeAttribute("aria-current");
        });
      }
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  sections.forEach(section => sectionObserver.observe(section));
}

const labContent = {
  engine: { icon: "⚙", title: "Engine basics", text: "An engine converts energy from fuel into mechanical power. Learning the four-stroke cycle is a useful starting point for understanding many petrol engines." },
  brakes: { icon: "◉", title: "Brake system basics", text: "A vehicle braking system slows or stops the wheels. Many cars use hydraulic brakes, where brake fluid transfers force from the pedal to the brake mechanism." },
  transmission: { icon: "↔", title: "Transmission basics", text: "The transmission transfers engine power to the driven wheels and helps provide a suitable speed and torque range for different driving conditions." }
};
document.querySelectorAll(".lab-tab").forEach(tab => tab.addEventListener("click", () => {
  document.querySelectorAll(".lab-tab").forEach(item => {
    item.classList.remove("active");
    item.setAttribute("aria-selected", "false");
    item.setAttribute("tabindex", "-1");
  });
  tab.classList.add("active");
  tab.setAttribute("aria-selected", "true");
  tab.setAttribute("tabindex", "0");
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
  assistantLauncher.setAttribute("aria-expanded", String(open));
  if (open) document.getElementById("assistant-close").focus();
}
assistantLauncher.addEventListener("click", () => toggleAssistant(!assistantPanel.classList.contains("open")));
document.getElementById("assistant-close").addEventListener("click", () => { toggleAssistant(false); assistantLauncher.focus(); });
document.querySelectorAll(".assistant-questions button").forEach(button => button.addEventListener("click", () => {
  document.getElementById("assistant-answer").textContent = button.dataset.answer;
}));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    toggleAssistant(false);
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.textContent = "☰";
  }
});
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Four-stroke engine simulator ---------- */
(function () {
  const sim = document.getElementById("engine-sim");
  if (!sim) return;
  const $ = id => document.getElementById(id);
  const el = {
    gas: $("eng-gas"), flame: $("eng-flame"), piston: $("eng-piston"), rod: $("eng-rod"),
    crank: $("eng-crank"), valveIn: $("eng-valve-in"), valveEx: $("eng-valve-ex"),
    spark: $("eng-spark"), flowIn: $("eng-flow-in"), flowEx: $("eng-flow-ex"),
    angle: $("eng-angle"), bar: $("eng-bar-fill"),
    kicker: $("stroke-kicker"), title: $("stroke-title"), text: $("stroke-text"),
    chipIn: $("chip-in"), chipEx: $("chip-ex"), chipSpark: $("chip-spark"), chipDir: $("chip-dir"),
    play: $("eng-play"), step: $("eng-step"), speed: $("eng-speed"), speedOut: $("eng-speed-out")
  };
  const pills = sim.querySelectorAll(".stroke-pill");

  // Geometry (SVG units): crank centre, crank radius, rod length, piston pin rest position
  const CX = 200, CY = 380, R = 40, L = 110, PIN_REST = 230, PISTON_TOP_REST = 185, HEAD = 170;
  const BASE_SPEED = 120; // crank degrees per second at 1x (one 720° cycle = 6 s)

  const STROKES = [
    { title: ["Intake", "ইনটেক"], range: ["0°–180°", "০°–১৮০°"], dir: ["Down ↓", "নিচে ↓"],
      text: ["The piston moves down and the intake valve opens. The falling piston draws the air–fuel mixture into the cylinder.",
             "পিস্টন নিচে নামে এবং ইনটেক ভালভ খোলে। নিচে নামার সময় পিস্টন সিলিন্ডারে বায়ু-জ্বালানির মিশ্রণ টেনে নেয়।"] },
    { title: ["Compression", "কম্প্রেশন"], range: ["180°–360°", "১৮০°–৩৬০°"], dir: ["Up ↑", "উপরে ↑"],
      text: ["Both valves are closed. The piston rises and squeezes the mixture into a small space, raising its pressure and temperature.",
             "দুটি ভালভই বন্ধ থাকে। পিস্টন উপরে উঠে মিশ্রণকে ছোট জায়গায় চাপ দেয়, ফলে এর চাপ ও তাপমাত্রা বাড়ে।"] },
    { title: ["Power", "পাওয়ার"], range: ["360°–540°", "৩৬০°–৫৪০°"], dir: ["Down ↓", "নিচে ↓"],
      text: ["Just before the top, the spark plug ignites the mixture. The hot expanding gas pushes the piston down — this is the only stroke that produces power.",
             "উপরে পৌঁছানোর ঠিক আগে স্পার্ক প্লাগ মিশ্রণে আগুন ধরায়। গরম গ্যাস প্রসারিত হয়ে পিস্টনকে নিচে ঠেলে দেয়—শুধু এই স্ট্রোকেই শক্তি তৈরি হয়।"] },
    { title: ["Exhaust", "এক্সহস্ট"], range: ["540°–720°", "৫৪০°–৭২০°"], dir: ["Up ↑", "উপরে ↑"],
      text: ["The exhaust valve opens and the piston rises again, pushing the burnt gases out. Then the cycle starts over.",
             "এক্সহস্ট ভালভ খোলে এবং পিস্টন আবার উপরে উঠে পোড়া গ্যাস বের করে দেয়। এরপর চক্রটি আবার শুরু হয়।"] }
  ];

  const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
  const num = n => currentLanguage === "bn" ? String(n).replace(/\d/g, d => BN_DIGITS[d]) : String(n);
  function setText(node, en, bn) {
    if (node.dataset.en === en && node.dataset.bn === bn) return;
    node.dataset.en = en;
    node.dataset.bn = bn;
    node.textContent = currentLanguage === "bn" ? bn : en;
  }
  function setChip(chip, on, en, bn) {
    chip.classList.toggle("on", on);
    setText(chip.querySelector("b"), en, bn);
  }

  const ramp = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  const lift = (angle, start, end, r = 18) => Math.min(ramp(angle, start, start + r), 1 - ramp(angle, end - r, end));
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const BLUE = [95, 180, 255], AMBER = [255, 190, 70], ORANGE = [255, 120, 40], GREY = [160, 160, 150];

  function gasColor(angle) {
    const s = Math.floor(angle / 180), t = (angle % 180) / 180;
    let c, a;
    if (s === 0) { c = BLUE; a = 0.18 + 0.1 * t; }
    else if (s === 1) { c = mix(BLUE, AMBER, t); a = 0.28 + 0.3 * t; }
    else if (s === 2) { c = mix(ORANGE, GREY, t); a = 0.7 - 0.4 * t; }
    else { c = GREY; a = 0.38 - 0.2 * t; }
    return `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
  }

  let theta = 0, playing = !reduceMotion, target = null, speed = 1;
  let visible = false, last = 0, rafId = 0;
  let lastStroke = -1, lastAngleText = "";

  function render() {
    const angle = ((theta % 720) + 720) % 720;
    const a = angle * Math.PI / 180;
    const pinY = CY - (R * Math.cos(a) + Math.sqrt(L * L - Math.pow(R * Math.sin(a), 2)));
    const dy = pinY - PIN_REST;
    const pistonTop = PISTON_TOP_REST + dy;

    el.piston.setAttribute("transform", `translate(0 ${dy.toFixed(2)})`);
    el.rod.setAttribute("y1", pinY.toFixed(2));
    el.rod.setAttribute("x2", (CX + R * Math.sin(a)).toFixed(2));
    el.rod.setAttribute("y2", (CY - R * Math.cos(a)).toFixed(2));
    el.crank.setAttribute("transform", `rotate(${angle.toFixed(2)} ${CX} ${CY})`);

    const h = Math.max(0, pistonTop - HEAD).toFixed(2);
    el.gas.setAttribute("height", h);
    el.gas.style.fill = gasColor(angle);
    el.flame.setAttribute("height", h);

    const inLift = lift(angle, 0, 180), exLift = lift(angle, 540, 720);
    el.valveIn.setAttribute("transform", `translate(0 ${(10 * inLift).toFixed(2)})`);
    el.valveEx.setAttribute("transform", `translate(0 ${(10 * exLift).toFixed(2)})`);
    el.flowIn.style.opacity = (0.9 * inLift).toFixed(2);
    el.flowEx.style.opacity = (0.9 * exLift).toFixed(2);
    el.flowIn.setAttribute("stroke-dashoffset", (-angle * 0.6).toFixed(1));
    el.flowEx.setAttribute("stroke-dashoffset", (-angle * 0.6).toFixed(1));

    const sparkOn = angle >= 348 && angle < 372;
    el.spark.setAttribute("opacity", sparkOn ? (0.65 + 0.35 * Math.sin(angle * 4)).toFixed(2) : "0");
    const flame = angle >= 352 && angle < 540 ? ramp(angle, 352, 368) * (1 - 0.85 * ramp(angle, 368, 540)) : 0;
    el.flame.setAttribute("opacity", flame.toFixed(2));

    const text = num(Math.round(angle)) + "°";
    if (text !== lastAngleText) { el.angle.textContent = text; lastAngleText = text; }
    el.bar.style.width = (angle / 720 * 100).toFixed(2) + "%";

    const stroke = Math.min(3, Math.floor(angle / 180));
    if (stroke !== lastStroke) {
      lastStroke = stroke;
      const s = STROKES[stroke];
      setText(el.kicker, `STROKE ${stroke + 1} OF 4 · ${s.range[0]}`, `স্ট্রোক ${num(stroke + 1)} / ৪ · ${s.range[1]}`);
      setText(el.title, s.title[0], s.title[1]);
      setText(el.text, s.text[0], s.text[1]);
      pills.forEach((pill, i) => {
        pill.classList.toggle("active", i === stroke);
        if (i === stroke) pill.setAttribute("aria-current", "true"); else pill.removeAttribute("aria-current");
      });
      setText(el.chipDir.querySelector("b"), s.dir[0], s.dir[1]);
    }
    setChip(el.chipIn, inLift > 0.05, inLift > 0.05 ? "Open" : "Closed", inLift > 0.05 ? "খোলা" : "বন্ধ");
    setChip(el.chipEx, exLift > 0.05, exLift > 0.05 ? "Open" : "Closed", exLift > 0.05 ? "খোলা" : "বন্ধ");
    const firing = angle >= 345 && angle < 400;
    setChip(el.chipSpark, firing, firing ? "Firing" : "Off", firing ? "জ্বলছে" : "বন্ধ");
  }

  function updatePlayLabel() {
    const label = el.play.querySelector("span");
    if (playing) {
      setText(label, "Pause", "থামান");
      el.play.setAttribute("aria-label", currentLanguage === "bn" ? "ইঞ্জিন অ্যানিমেশন থামান" : "Pause engine animation");
    } else {
      setText(label, "Play", "চালান");
      el.play.setAttribute("aria-label", currentLanguage === "bn" ? "ইঞ্জিন অ্যানিমেশন চালান" : "Play engine animation");
    }
  }

  function frame(now) {
    rafId = 0;
    if (!playing || !visible) return;
    if (!last) { // first frame after (re)starting: just set the clock
      last = now;
      rafId = requestAnimationFrame(frame);
      return;
    }
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    theta += BASE_SPEED * speed * dt;
    if (target !== null && theta >= target) {
      theta = target % 720;
      target = null;
      playing = false;
      updatePlayLabel();
      render();
      return;
    }
    if (target === null && theta >= 720) theta -= 720;
    render();
    rafId = requestAnimationFrame(frame);
  }
  function start() {
    if (rafId || !playing || !visible) return;
    last = 0;
    rafId = requestAnimationFrame(frame);
  }

  function playStroke(stroke) {
    theta = stroke * 180;
    target = theta + 179.99; // stop just before the boundary so the finished stroke stays selected
    playing = true;
    updatePlayLabel();
    render();
    start();
  }

  el.play.addEventListener("click", () => {
    target = null;
    theta = ((theta % 720) + 720) % 720;
    playing = !playing;
    updatePlayLabel();
    start();
  });
  el.step.addEventListener("click", () => {
    const angle = ((theta % 720) + 720) % 720;
    playStroke((Math.floor(angle / 180) + 1) % 4);
  });
  pills.forEach(pill => pill.addEventListener("click", () => playStroke(Number(pill.dataset.stroke))));
  el.speed.addEventListener("input", () => {
    speed = Number(el.speed.value);
    el.speedOut.textContent = num(speed) + "×";
  });
  languageButton.addEventListener("click", () => {
    el.speedOut.textContent = num(speed) + "×";
    lastAngleText = "";
    render();
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) start();
    }, { threshold: 0.25 }).observe(sim);
  } else {
    visible = true;
    start();
  }

  el.speedOut.textContent = num(speed) + "×";
  updatePlayLabel();
  render();
})();

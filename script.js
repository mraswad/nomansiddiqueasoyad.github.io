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
  window.dispatchEvent(new CustomEvent("site-language", { detail: language }));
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
  progress.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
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
  }, { threshold: 0.01, rootMargin: "0px 0px -40px 0px" });
  revealItems.forEach((el, index) => {
    el.style.transitionDelay = `${Math.min(index % 4, 3) * 55}ms`;
    observer.observe(el);
  });
} else {
  revealItems.forEach(el => el.classList.add("visible"));
}

const sections = document.querySelectorAll("main section[id], #cooling-lab, #ecf");
const navLinks = document.querySelectorAll(".nav-links a");
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const target = ["cooling-lab", "ecf", "lubrication", "gear-pump", "fuel"].includes(entry.target.id) ? "engine" : entry.target.id;
      if (entry.isIntersecting && [...navLinks].some(link => link.getAttribute("href") === `#${target}`)) {
        navLinks.forEach(link => {
          const active = link.getAttribute("href") === `#${target}`;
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
/* ---------- Pressure feed lubrication simulator ---------- */
(function () {
  const sim = document.getElementById("lub-sim");
  if (!sim) return;
  const $ = id => document.getElementById(id);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
  const isBn = () => currentLanguage === "bn";
  const num = n => isBn() ? String(n).replace(/\d/g, d => BN_DIGITS[d]) : String(n);
  const T = (en, bn) => isBn() ? bn : en;
  function setText(node, en, bn) {
    if (node.dataset.en === en && node.dataset.bn === bn) return;
    node.dataset.en = en; node.dataset.bn = bn;
    node.textContent = isBn() ? bn : en;
  }
  const cache = new Map();
  function setPlain(node, text) { if (cache.get(node) !== text) { cache.set(node, text); node.textContent = text; } }
  function setAttr(node, name, value) { const key = node; const k = name; const m = cache.get(key) || {}; if (m[k] === value) return; m[k] = value; cache.set(key, m); node.setAttribute(name, value); }

  // Components in the order the oil visits them: [key, title, text, why]
  const COMP = [
    ["sump", ["Oil sump (oil pan)", "অয়েল সাম্প (অয়েল প্যান)"],
      ["The oil reservoir at the bottom of the engine. It stores the oil, lets it cool and settle, and lets air bubbles escape before the pump picks it up again.", "ইঞ্জিনের নিচের তেল জমা রাখার পাত্র। এখানে তেল জমে, ঠান্ডা হয় এবং বাতাসের বুদবুদ বেরিয়ে যায়, তারপর পাম্প আবার তেল তুলে নেয়।"],
      ["If the level falls below the minimum mark, the pickup can suck air and pressure collapses.", "তেলের লেভেল সর্বনিম্ন দাগের নিচে নামলে পিকআপ বাতাস টেনে নিতে পারে, তখন চাপ হঠাৎ কমে যায়।"]],
    ["strainer", ["Pickup and strainer", "পিকআপ ও স্ট্রেইনার"],
      ["A mesh screen on the end of the pickup tube. It stops large particles from entering the pump. The pickup sits near the bottom of the sump and must always stay under the oil.", "পিকআপ নলের মুখে লাগানো জালি। বড় ময়লার কণা পাম্পে ঢুকতে দেয় না। পিকআপ সাম্পের নিচের দিকে থাকে এবং সবসময় তেলের নিচে ডুবে থাকতে হয়।"],
      ["The suction side is at low pressure, so low oil or a loose pipe lets air in.", "সাকশন দিকে চাপ কম, তাই তেল কম থাকলে বা নল আলগা হলে বাতাস ঢুকে যায়।"]],
    ["pump", ["Oil pump (gear type)", "অয়েল পাম্প (গিয়ার টাইপ)"],
      ["Two meshing gears trap oil between their teeth and carry it round to the outlet. The crankshaft drives it, so flow rises with engine speed.", "দুটি গিয়ার পরস্পরের সঙ্গে ঘুরে দাঁতের ফাঁকে তেল আটকে আউটলেটে পৌঁছে দেয়। এটি ক্র্যাঙ্কশাফট দিয়ে চলে, তাই ইঞ্জিনের গতি বাড়লে প্রবাহও বাড়ে।"],
      ["A pump makes flow, not pressure. Pressure comes from the resistance of the bearings and passages.", "পাম্প প্রবাহ তৈরি করে, চাপ নয়। চাপ তৈরি হয় বিয়ারিং ও তেলের পথের বাধার কারণে।"]],
    ["relief", ["Pressure relief valve", "প্রেসার রিলিফ ভালভ"],
      ["A spring-loaded plunger. When pressure rises above its set value (about 4.5 bar here) it opens and dumps the extra oil back to the sump.", "স্প্রিং-যুক্ত একটি প্লাঙ্গার। চাপ নির্ধারিত মানের (এখানে প্রায় ৪.৫ বার) বেশি হলে এটি খুলে বাড়তি তেল সাম্পে ফেরত পাঠায়।"],
      ["It protects the filter, seals and gaskets, especially with cold, thick oil or at high rpm.", "ঠান্ডা ঘন তেল বা বেশি আরপিএমে এটি ফিল্টার, সিল ও গ্যাসকেটকে বাঁচায়।"]],
    ["filter", ["Oil filter", "অয়েল ফিল্টার"],
      ["Pleated paper traps soot, metal dust and dirt. The more it clogs, the bigger the pressure drop across it.", "ভাঁজ করা কাগজের এলিমেন্ট কার্বন, ধাতুর গুঁড়া ও ময়লা আটকে রাখে। যত বেশি ময়লা জমে, ফিল্টারের দুই পাশে চাপের পার্থক্য তত বাড়ে।"],
      ["Change it with the oil, following the maker's schedule.", "নির্মাতার নির্দেশিত সময়ে তেলের সঙ্গে ফিল্টারও বদলাতে হয়।"]],
    ["bypass", ["Filter bypass valve", "ফিল্টার বাইপাস ভালভ"],
      ["If the filter is so clogged that the pressure drop passes about 1 bar, this valve opens so the engine still gets oil, but the oil is no longer filtered.", "ফিল্টার এতটা বন্ধ হয়ে গেলে যে চাপের পার্থক্য প্রায় ১ বার ছাড়ায়, এই ভালভ খুলে যায়। ইঞ্জিন তেল পায় ঠিকই, কিন্তু তা আর ছাঁকা থাকে না।"],
      ["Dirty oil for a short time is better than no oil, but running like this wears the bearings.", "অল্প সময়ের জন্য ময়লা তেল, তেল না পাওয়ার চেয়ে ভালো, কিন্তু এভাবে চালালে বিয়ারিং ক্ষয় হয়।"]],
    ["gallery", ["Main oil gallery", "মেইন অয়েল গ্যালারি"],
      ["A long drilled passage in the block that carries pressurised oil to every branch: main bearings, big-end bearings and the camshaft.", "ব্লকের ভেতরের লম্বা ছিদ্রপথ, যা চাপযুক্ত তেল সব শাখায় পৌঁছে দেয়: মেইন বিয়ারিং, বিগ-এন্ড বিয়ারিং ও ক্যামশাফট।"],
      ["The pressure sender is fitted here, so the gauge shows gallery pressure.", "প্রেসার সেন্ডার এখানে লাগানো থাকে, তাই গেজে গ্যালারির চাপ দেখা যায়।"]],
    ["sender", ["Oil pressure sender and gauge", "অয়েল প্রেসার সেন্ডার ও গেজ"],
      ["A sensor on the gallery. It drives the dashboard gauge or the red oil warning light, which comes on when pressure falls too low (set to 0.8 bar in this model).", "গ্যালারিতে লাগানো একটি সেন্সর। এটি ড্যাশবোর্ডের গেজ বা লাল অয়েল ওয়ার্নিং লাইট চালায়, চাপ খুব কমে গেলে (এই মডেলে ০.৮ বার) লাইট জ্বলে।"],
      ["If the red light comes on while driving, stop safely and switch off. Do not keep driving.", "চলার সময় লাল লাইট জ্বললে নিরাপদে থেমে ইঞ্জিন বন্ধ করুন, চালিয়ে যাবেন না।"]],
    ["main", ["Main bearings", "মেইন বিয়ারিং"],
      ["Soft metal shells that hold the crankshaft. Oil under pressure forms a thin wedge so metal never touches metal.", "নরম ধাতুর শেল যা ক্র্যাঙ্কশাফটকে ধরে রাখে। চাপের তেল পাতলা স্তর তৈরি করে, ফলে ধাতুতে ধাতু ছোঁয়া লাগে না।"],
      ["This is hydrodynamic lubrication. With too little pressure the film breaks and the bearing wears quickly.", "একে হাইড্রোডায়নামিক লুব্রিকেশন বলে। চাপ কম হলে তেলের স্তর ভেঙে যায় এবং বিয়ারিং দ্রুত ক্ষয় হয়।"]],
    ["bigend", ["Big-end bearings and crank drilling", "বিগ-এন্ড বিয়ারিং ও ক্র্যাঙ্ক ড্রিলিং"],
      ["Oil passes through drilled holes inside the crankshaft to reach the connecting-rod bearings on the crank pins.", "ক্র্যাঙ্কশাফটের ভেতরের ছিদ্র দিয়ে তেল ক্র্যাঙ্ক পিনের কানেক্টিং রড বিয়ারিংয়ে পৌঁছায়।"],
      ["These bearings turn fast and carry the combustion load, so they are among the first to suffer from oil starvation.", "এই বিয়ারিংগুলো দ্রুত ঘোরে ও দহনের চাপ বহন করে, তাই তেলের অভাবে সবার আগে ক্ষতিগ্রস্তদের মধ্যে থাকে।"]],
    ["cam", ["Camshaft bearings and valve train", "ক্যামশাফট বিয়ারিং ও ভালভ ট্রেন"],
      ["A branch of the gallery feeds the camshaft journals, and oil thrown off them lubricates the cam lobes and followers.", "গ্যালারির একটি শাখা ক্যামশাফটের জার্নালে তেল দেয়, আর সেখান থেকে ছিটকে আসা তেল ক্যাম লোব ও ফলোয়ারকে পিচ্ছিল রাখে।"],
      ["Oil reaches the top of the engine last, so trouble at low pressure often shows up here first.", "তেল ইঞ্জিনের মাথায় সবার শেষে পৌঁছায়, তাই কম চাপে সমস্যা প্রায়ই এখানেই আগে ধরা পড়ে।"]],
    ["drain", ["Drain-back and splash", "ড্রেন-ব্যাক ও স্প্ল্যাশ"],
      ["After lubricating, oil drips and flows back down to the sump. Oil thrown from the spinning crank also lubricates and cools the cylinder walls.", "পিচ্ছিল করার পর তেল ফোঁটা ফোঁটা হয়ে ও গড়িয়ে সাম্পে ফিরে আসে। ঘূর্ণায়মান ক্র্যাঙ্ক থেকে ছিটকে যাওয়া তেল সিলিন্ডারের দেয়ালকেও পিচ্ছিল ও ঠান্ডা রাখে।"],
      ["The circuit is closed: sump, pump, filter, gallery, bearings, and back to the sump.", "চক্রটি বন্ধ: সাম্প, পাম্প, ফিল্টার, গ্যালারি, বিয়ারিং, আবার সাম্প।"]]
  ];

  // Advisor messages: key -> [level, en, bn]
  const ADV = {
    seized: ["bad", "Engine seized. Without an oil film the bearings welded themselves to the crankshaft. Press Rebuild to try again.", "ইঞ্জিন সিজ হয়ে গেছে। তেলের স্তর না থাকায় বিয়ারিং ক্র্যাঙ্কশাফটের সঙ্গে আটকে গেছে। আবার চেষ্টা করতে নতুন করুন চাপুন।"],
    off: ["off", "Engine off. If the pump does not turn there is no pressure. Press Start.", "ইঞ্জিন বন্ধ। পাম্প না ঘুরলে চাপও থাকে না। স্টার্ট চাপুন।"],
    crank: ["warn", "Cranking: the pump is turning slowly, so pressure is still building.", "ক্র্যাঙ্কিং: পাম্প ধীরে ঘুরছে, তাই চাপ এখনো বাড়ছে।"],
    air: ["bad", "The pickup is out of the oil. The pump sucks air and pressure collapses.", "পিকআপ তেলের বাইরে। পাম্প বাতাস টানছে, তাই চাপ ধসে পড়ছে।"],
    lowlvl: ["warn", "Oil is below the MIN mark. Air starts to mix in and pressure drops. Top it up.", "তেল MIN দাগের নিচে। বাতাস মিশতে শুরু করেছে এবং চাপ কমছে। তেল দিন।"],
    starved: ["bad", "Pressure is too low for this speed. The oil film is breaking and the bearings are being damaged.", "এই গতির জন্য চাপ খুব কম। তেলের স্তর ভেঙে যাচ্ছে এবং বিয়ারিং ক্ষতিগ্রস্ত হচ্ছে।"],
    bypass: ["warn", "The filter is so clogged that the bypass valve has opened. The engine gets oil, but unfiltered.", "ফিল্টার এত বন্ধ যে বাইপাস ভালভ খুলে গেছে। ইঞ্জিন তেল পাচ্ছে, কিন্তু ছাঁকা ছাড়া।"],
    cold: ["ok", "Cold oil is thick, so pressure rises until the relief valve opens and sends the extra oil back to the sump.", "ঠান্ডা তেল ঘন, তাই চাপ বাড়ে এবং রিলিফ ভালভ খুলে বাড়তি তেল সাম্পে ফেরত পাঠায়।"],
    relief: ["ok", "The relief valve is open and holds the pressure at its set value.", "রিলিফ ভালভ খোলা, চাপ নির্ধারিত মানে ধরে রাখছে।"],
    marginal: ["warn", "Pressure is only just enough for this speed. Hot, thin oil and worn bearings both make it worse.", "এই গতির জন্য চাপ সবে যথেষ্ট। গরম পাতলা তেল ও ক্ষয়ে যাওয়া বিয়ারিং দুটোই পরিস্থিতি খারাপ করে।"],
    ok: ["ok", "Healthy: pressure is steady and a full oil film protects every bearing.", "সব ঠিক আছে: চাপ স্থির এবং প্রতিটি বিয়ারিং পূর্ণ তেলের স্তরে সুরক্ষিত।"]
  };

  const PRESETS = {
    normal: { rpm: 2000, temp: 90, level: 75, clog: 10, wear: 10 },
    cold: { rpm: 1500, temp: 15, level: 75, clog: 10, wear: 10 },
    hot: { rpm: 800, temp: 120, level: 70, clog: 20, wear: 20 },
    clog: { rpm: 3500, temp: 90, level: 75, clog: 85, wear: 10 },
    low: { rpm: 3500, temp: 90, level: 8, clog: 10, wear: 10 },
    worn: { rpm: 3000, temp: 105, level: 75, clog: 10, wear: 90 }
  };

  /* ---- DOM ---- */
  const svg = $("lub-svg");
  const el = {
    oil: $("lub-oil"), oilTop: $("lub-oiltop"), gearA: $("lub-gearA"), gearB: $("lub-gearB"), pulse: $("lub-pulse"),
    pumpOil: $("lub-pump-oil"), plunger: $("lub-rplunger"), spring: $("lub-rspring"), dirt: $("lub-fdirt"),
    ball: $("lub-bball"), led: $("lub-sled"), dn: $("lub-dn"), air: $("lub-air"), airflow: $("lub-airflow"),
    fly: $("lub-fly"), pul: $("lub-pul"), wrap: $("lub-crankwrap"), drops: $("lub-drops"),
    needle: $("lub-needle"), lamp: $("lub-lamp"), dial: $("lub-dial"),
    p: $("lub-p"), psi: $("lub-psi"), hv: $("lub-health-val"), hf: $("lub-health-fill"), rebuild: $("lub-rebuild"),
    advice: $("lub-advice"), adviceText: $("lub-advice-text"), start: $("lub-start"),
    kicker: $("lub-kicker"), title: $("lub-title"), text: $("lub-text"), why: $("lub-why")
  };
  const flows = [...svg.querySelectorAll(".l-flow")];
  const lobes = [1, 2, 3, 4].map(i => $("lub-l" + i));
  const mainBrg = [1, 2, 3].map(i => $("lub-mb" + i));
  const camBrg = [1, 2].map(i => $("lub-cb" + i));
  const films = [...svg.querySelectorAll(".l-film")];
  const throws = [1, 2].map(i => ({ a: $("lub-t" + i + "a"), b: $("lub-t" + i + "b"), r: $("lub-t" + i + "r"), p: $("lub-t" + i + "p"), g: $("lub-t" + i + "g") }));
  const inputs = { rpm: $("lub-rpm"), temp: $("lub-temp"), level: $("lub-level"), clog: $("lub-clog"), wear: $("lub-wear") };
  const outs = { rpm: $("lub-rpm-out"), temp: $("lub-temp-out"), level: $("lub-level-out"), clog: $("lub-clog-out"), wear: $("lub-wear-out") };
  const chip = k => { const c = $("lub-c-" + k); return { c, b: c.querySelector("b") }; };
  const chips = { flow: chip("flow"), need: chip("need"), dp: chip("dp"), relief: chip("relief"), bypass: chip("bypass"), film: chip("film") };

  /* ---- Gauge dial ---- */
  const GCX = 100, GCY = 95, GMAX = 7, GA0 = -125, GSW = 250;
  const gpt = (v, r) => { const a = (GA0 + v / GMAX * GSW) * Math.PI / 180; return [GCX + r * Math.sin(a), GCY - r * Math.cos(a)]; };
  function arc(v0, v1, r) {
    const [x0, y0] = gpt(v0, r), [x1, y1] = gpt(v1, r);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${(v1 - v0) / GMAX * GSW > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  function buildDial() {
    let h = "";
    [[0, .8, "bad"], [.8, 1.5, "am"], [1.5, 4.8, "ok"], [4.8, 5.6, "am"], [5.6, 7, "bad"]].forEach(z => { h += `<path class="l-gz l-gz-${z[2]}" d="${arc(z[0], z[1], 74)}"/>`; });
    for (let v = 0; v <= GMAX; v += .5) {
      const major = Number.isInteger(v), [x0, y0] = gpt(v, major ? 63 : 66), [x1, y1] = gpt(v, 69);
      h += `<line class="l-gtick" x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}"/>`;
      if (major) { const [tx, ty] = gpt(v, 53); h += `<text class="l-gt" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}">${num(v)}</text>`; }
    }
    el.dial.innerHTML = h;
  }
  buildDial();

  /* ---- State ---- */
  const P = { rpm: 2000, temp: 90, level: 75, clog: 10, wear: 10 };
  const S = { rpm: 0, running: !reduceMotion, crank: 0, health: 100, seized: false, theta: 0, phase: 0, needle: 0, t: 0, sel: -1, adv: "" };
  const M = {}; // latest model outputs
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mixHex = (a, b, t) => { const x = hex(a), y = hex(b); return "rgb(" + x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",") + ")"; };
  const spawnT = { v: 0 };

  /* ---- Drops and ripples ---- */
  const NS = "http://www.w3.org/2000/svg";
  const drops = [], ripples = [];
  for (let i = 0; i < 14; i++) { const c = document.createElementNS(NS, "circle"); c.setAttribute("r", "2.2"); c.setAttribute("class", "l-drop"); c.style.opacity = 0; el.drops.appendChild(c); drops.push({ c, x: 0, y: 0, v: 0, on: false }); }
  for (let i = 0; i < 5; i++) { const e = document.createElementNS(NS, "ellipse"); e.setAttribute("class", "l-ripple"); el.drops.appendChild(e); ripples.push({ e, x: 0, y: 0, t: 1 }); }

  /* ---- Model ---- */
  function model(dt) {
    const crankingPhase = S.running && S.crank < 0.9;
    const desired = S.seized ? 0 : S.running ? (crankingPhase ? 250 : P.rpm) : 0;
    if (S.seized) S.rpm *= Math.max(0, 1 - dt * 8); else S.rpm += (desired - S.rpm) * Math.min(1, dt * (desired > S.rpm ? 3 : 2.5));
    if (S.rpm < 8 && desired === 0) S.rpm = 0;
    if (S.running) S.crank += dt;
    const rpm = S.rpm, lvl = P.level, clog = P.clog / 100, wear = P.wear / 100;
    const visc = Math.pow(2, (90 - P.temp) / 45);
    const aer = lvl >= 30 ? 0 : lvl >= 18 ? (30 - lvl) / 12 * 0.5 : 0.5 + (18 - lvl) / 18 * 0.45;
    const raw = 1.3 * (rpm / 1000) * visc * (1 - 0.55 * wear) * (1 - aer);
    const R = 4.5;
    const pp = raw <= R ? raw : R + Math.min(0.6, 0.06 * (raw - R));
    const reliefOpen = rpm > 20 ? clamp((raw - R * 0.92) / (R * 0.16), 0, 1) : 0;
    const dpf = pp * (0.04 + 0.85 * clog * clog);
    const byp = clamp((dpf - 0.9) / 0.25, 0, 1);
    const drop = byp > 0.01 ? Math.min(dpf, 1.0) : dpf;
    const pg = Math.max(0, pp - drop);
    const dirty = byp * clamp(0.35 + (dpf - 1) / 3, 0.35, 1);
    const need = clamp(Math.max(0.8, 0.7 * rpm / 1000), 0.8, 3.5);
    const ratio = rpm > 60 ? pg / need : 0;
    const film = clamp(ratio, 0, 1);
    const flow = rpm * 0.0145 * (1 - 0.9 * aer) * (0.75 + 0.25 * Math.min(1, visc));
    const cranking = S.running && rpm > 60 && rpm < 400 && crankingPhase;
    Object.assign(M, { rpm, aer, raw, pp, pg, reliefOpen, dpf, byp, dirty, need, ratio, film, flow, cranking, visc });
    if (rpm >= 500 && !S.seized) {
      const rate = (ratio < 1 ? Math.pow(1 - ratio, 2) * 8 : 0) + 0.3 * dirty;
      S.health = Math.max(0, S.health - rate * dt);
      if (S.health <= 0) { S.seized = true; S.running = false; }
    }
  }

  /* ---- Render ---- */
  function filmState() {
    if (S.seized) return "bad";
    if (M.rpm < 60) return "off";
    if (M.cranking) return "warn";
    return M.ratio >= 1 ? "ok" : M.ratio >= 0.6 ? "warn" : "bad";
  }
  function render(dt) {
    const rpm = M.rpm, run = Math.min(1, rpm / 250);
    const omega = rpm > 20 ? 40 + rpm * 0.075 : 0;
    S.theta += omega * dt;
    S.phase += (18 + M.flow * 3.2) * dt * (rpm > 20 ? 1 : 0);
    const a = S.theta * Math.PI / 180, cam = a / 2;
    const state = filmState();
    const col = state === "bad" ? "#ff5a3c" : state === "warn" ? "#ffb020" : null;

    // oil level and surface wave
    const h = 16 + 56 * P.level / 100, top = 440 - h;
    let d = "M116 " + top.toFixed(1);
    for (let i = 1; i <= 20; i++) { const x = 116 + 638 * i / 20; d += "L" + x.toFixed(1) + " " + (top + Math.sin(i * 0.9 + S.t * 2.2) * (0.6 + Math.min(2.2, rpm / 2500))).toFixed(1); }
    setAttr(el.oilTop, "d", d);
    setAttr(el.oil, "d", d + "V440H116Z");

    // pump gears, pulse
    const ga = S.theta * 1.5;
    setAttr(el.gearA, "transform", `translate(158 296) rotate(${ga.toFixed(1)})`);
    setAttr(el.gearB, "transform", `translate(182 296) rotate(${(-ga + 22.5).toFixed(1)})`);
    el.pumpOil.style.opacity = (0.12 + 0.5 * run * (1 - M.aer * 0.8)).toFixed(2);
    const pf = (S.phase / 40) % 1;
    el.pulse.setAttribute("r", (4 + pf * 12).toFixed(1));
    el.pulse.style.opacity = (run * (1 - pf) * 0.7).toFixed(2);

    // relief valve
    const ro = M.reliefOpen, top2 = 309 + 20 * ro, bot = top2 + 14;
    setAttr(el.plunger, "y", top2.toFixed(1));
    let sp = "M235 352", n = 5, y0 = 352, y1 = bot;
    for (let i = 1; i <= n; i++) sp += `L${i % 2 ? 229 : 241} ${(y0 + (y1 - y0) * (i - 0.5) / n).toFixed(1)}`;
    setAttr(el.spring, "d", sp + `L235 ${y1.toFixed(1)}`);

    // filter, bypass, sender
    el.dirt.style.opacity = (P.clog / 100 * 0.75).toFixed(2);
    setAttr(el.ball, "cy", (256 - 12 * M.byp).toFixed(1));
    const sled = rpm < 60 ? "var(--muted)" : M.pg < 0.8 ? "var(--warn)" : "var(--accent)";
    el.led.style.fill = sled;

    // flows
    const light = document.body.classList.contains("light");
    el.dn.style.color = mixHex(light ? "#c98200" : "#f5b83d", light ? "#7a4515" : "#a8602a", M.dirty);
    const pr = Math.min(1, M.pg / 3), pre = 0.4 + 0.6 * Math.min(1, M.pp / 3);
    const op = { a: run * (0.35 + 0.4 * (1 - M.aer)), b: run * pre, c: run * clamp((ro - 0.35) / 0.5, 0, 1), d: run * M.byp, e: run * (0.3 + 0.7 * pr), f: run * 0.55 };
    const sp2 = { a: 0.8, b: 1, c: 1.2, d: 0.9, e: 0.9, f: 0.5 };
    flows.forEach(f => { const k = f.dataset.k; f.style.opacity = op[k].toFixed(2); f.setAttribute("stroke-dashoffset", (-(S.phase * sp2[k]) % 220).toFixed(1)); });
    el.airflow.style.opacity = (run * clamp(M.aer * 1.6, 0, 0.9)).toFixed(2);
    el.airflow.setAttribute("stroke-dashoffset", (-(S.phase * 1.4) % 260).toFixed(1));
    el.air.setAttribute("opacity", P.level < 18 && rpm > 60 ? (0.6 + 0.4 * Math.sin(S.t * 8)).toFixed(2) : "0");

    // crank, throws, flywheel, cam
    const jit = state === "bad" && rpm > 60 ? Math.sin(S.t * 90) * 0.7 : 0;
    setAttr(el.wrap, "transform", `translate(${jit.toFixed(2)} 0)`);
    [0, 1].forEach(i => {
      const py = 260 - 22 * Math.cos(a + i * Math.PI), t = throws[i], x = i ? 578 : 468;
      t.a.setAttribute("y2", py.toFixed(1)); t.b.setAttribute("y2", py.toFixed(1));
      t.p.setAttribute("y", (py - 6).toFixed(1)); t.g.setAttribute("y", (py - 12).toFixed(1));
      t.r.setAttribute("y", (py - 46).toFixed(1));
      t.g.style.stroke = col || "var(--accent)";
      t.g.style.fill = M.film > 0.05 ? "color-mix(in srgb,var(--oil) " + Math.round(M.film * 45) + "%,transparent)" : "none";
    });
    setAttr(el.fly, "transform", `translate(705 260) rotate(${S.theta.toFixed(1)})`);
    setAttr(el.pul, "transform", `translate(380 260) rotate(${S.theta.toFixed(1)})`);
    lobes.forEach((l, i) => l.setAttribute("ry", (6 + 9 * Math.abs(Math.cos(cam + i * 1.3))).toFixed(1)));
    [...mainBrg, ...camBrg].forEach(b => { b.style.stroke = col || "var(--accent)"; });
    const camFilm = clamp(M.film * (M.pg > 0 ? Math.min(1, M.pg / (M.need * 1.1)) : 0), 0, 1);
    films.forEach((f, i) => { f.style.opacity = ((i < 3 ? M.film : camFilm) * 0.7).toFixed(2); });

    // drops and ripples
    spawnT.v += dt * run * (M.flow / 8) * (1 - M.aer * 0.7);
    while (spawnT.v > 0.18) {
      spawnT.v -= 0.18;
      const free = drops.find(q => !q.on); if (!free) break;
      free.on = true; free.x = [430, 540, 650][Math.floor(Math.random() * 3)] + (Math.random() * 16 - 8); free.y = 286; free.v = 20 + Math.random() * 20;
    }
    drops.forEach(q => {
      if (!q.on) return;
      q.v += 520 * dt; q.y += q.v * dt;
      if (q.y >= top) { q.on = false; q.c.style.opacity = 0; const r = ripples.find(z => z.t >= 1); if (r) { r.t = 0; r.x = q.x; r.y = top; } return; }
      q.c.setAttribute("cx", q.x.toFixed(1)); q.c.setAttribute("cy", q.y.toFixed(1)); q.c.style.opacity = 0.9;
    });
    ripples.forEach(r => { if (r.t >= 1) return; r.t = Math.min(1, r.t + dt * 2.2); r.e.setAttribute("cx", r.x.toFixed(1)); r.e.setAttribute("cy", r.y.toFixed(1)); r.e.setAttribute("rx", (2 + r.t * 12).toFixed(1)); r.e.setAttribute("ry", (1 + r.t * 3).toFixed(1)); r.e.style.opacity = ((1 - r.t) * 0.8).toFixed(2); });

    // gauge
    S.needle += (M.pg - S.needle) * Math.min(1, dt * 6);
    const jitter = rpm > 60 ? Math.sin(S.t * 13) * 0.025 : 0;
    const na = GA0 + clamp(S.needle + jitter, 0, GMAX) / GMAX * GSW;
    setAttr(el.needle, "transform", `rotate(${na.toFixed(1)} 100 95)`);
    const low = rpm < 60 || M.pg < 0.8;
    el.lamp.setAttribute("class", low ? (S.running || S.seized ? "on blink" : "on") : "");
    setPlain(el.p, num(M.pg.toFixed(1)));
    setPlain(el.psi, num(Math.round(M.pg * 14.5)) + " " + T("psi", "পিএসআই"));

    // health
    setPlain(el.hv, num(Math.round(S.health)) + "%");
    el.hf.style.width = S.health.toFixed(1) + "%";
    el.hf.style.background = S.health > 60 ? "var(--accent)" : S.health > 30 ? "var(--amber)" : "var(--warn)";
    el.rebuild.hidden = !(S.health < 99.5 || S.seized);
  }

  /* ---- Texts that depend on the model ---- */
  const bnN = n => String(n).replace(/\d/g, d => BN_DIGITS[d]);
  function updateTexts() {
    const st = filmState();
    setPlain(chips.flow.b, num(Math.round(M.flow)) + " " + T("L/min", "লি./মি."));
    setPlain(chips.need.b, M.rpm < 60 ? "–" : num(M.need.toFixed(1)) + " " + T("bar", "বার"));
    setPlain(chips.dp.b, num(M.dpf.toFixed(1)) + " " + T("bar", "বার"));
    const ro = M.reliefOpen > 0.3, bo = M.byp > 0.3;
    setText(chips.relief.b, ro ? "Open" : "Closed", ro ? "খোলা" : "বন্ধ");
    setText(chips.bypass.b, bo ? "Open" : "Closed", bo ? "খোলা" : "বন্ধ");
    chips.relief.c.classList.toggle("on", ro);
    chips.bypass.c.classList.toggle("on", bo); chips.bypass.c.classList.toggle("warn", bo);
    const fm = { off: ["Engine off", "ইঞ্জিন বন্ধ"], ok: ["Full film", "পূর্ণ স্তর"], warn: M.cranking ? ["Building", "তৈরি হচ্ছে"] : ["Thin film", "পাতলা স্তর"], bad: S.seized ? ["Seized", "সিজ"] : ["Broken", "ভাঙা"] }[st];
    setText(chips.film.b, fm[0], fm[1]);
    chips.film.c.classList.toggle("warn", st === "warn"); chips.film.c.classList.toggle("bad", st === "bad");
    chips.film.c.classList.toggle("on", st === "ok");

    let key = "ok";
    if (S.seized) key = "seized";
    else if (M.rpm < 60) key = "off";
    else if (M.cranking) key = "crank";
    else if (P.level < 18) key = "air";
    else if (st === "bad") key = "starved";
    else if (P.level < 30) key = "lowlvl";
    else if (M.byp > 0.3) key = "bypass";
    else if (M.reliefOpen > 0.3) key = P.temp < 50 ? "cold" : "relief";
    else if (M.ratio < 1) key = "marginal";
    if (key !== S.adv) { S.adv = key; const a = ADV[key]; el.advice.dataset.level = a[0]; setText(el.adviceText, a[1], a[2]); }
    el.start.firstElementChild && setText(el.start.firstElementChild, S.running ? "Stop engine" : "Start engine", S.running ? "ইঞ্জিন বন্ধ করুন" : "ইঞ্জিন চালু করুন");
    el.start.disabled = S.seized;
  }
  function refreshOuts() {
    setPlain(outs.rpm, num(P.rpm) + " " + T("rpm", "আরপিএম"));
    setPlain(outs.temp, num(P.temp) + " °C");
    setPlain(outs.level, num(P.level) + "%");
    setPlain(outs.clog, num(P.clog) + "%");
    setPlain(outs.wear, num(P.wear) + "%");
  }

  /* ---- Component selection ---- */
  const hots = [...svg.querySelectorAll(".l-hot")];
  function select(i) {
    S.sel = i;
    const c = COMP[i];
    hots.forEach(h => h.classList.toggle("sel", h.dataset.comp === c[0]));
    setText(el.kicker, `PART ${i + 1} OF ${COMP.length}`, `অংশ ${bnN(i + 1)} / ${bnN(COMP.length)}`);
    setText(el.title, c[1][0], c[1][1]);
    setText(el.text, c[2][0], c[2][1]);
    setText(el.why, c[3][0], c[3][1]);
  }
  hots.forEach(h => {
    const go = () => select(COMP.findIndex(c => c[0] === h.dataset.comp));
    h.addEventListener("click", go);
    h.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
  $("lub-next").addEventListener("click", () => select((S.sel + 1) % COMP.length));

  /* ---- Controls ---- */
  Object.keys(inputs).forEach(k => inputs[k].addEventListener("input", () => { P[k] = Number(inputs[k].value); refreshOuts(); kick(); }));
  function applyPreset(name) {
    Object.assign(P, PRESETS[name]);
    Object.keys(inputs).forEach(k => { inputs[k].value = P[k]; });
    refreshOuts();
    if (!S.seized && !S.running) { S.running = true; S.crank = 0; }
    kick();
  }
  sim.querySelectorAll(".lub-preset").forEach(b => b.addEventListener("click", () => applyPreset(b.dataset.preset)));
  el.start.addEventListener("click", () => { if (S.seized) return; S.running = !S.running; if (S.running) S.crank = 0; kick(); });
  el.rebuild.addEventListener("click", () => { S.health = 100; S.seized = false; kick(); });
  languageButton.addEventListener("click", () => { buildDial(); refreshOuts(); cache.clear(); S.adv = ""; select(S.sel); });

  /* ---- Loop (runs only while the section is on screen) ---- */
  let visible = false, last = 0, raf = 0;
  function frame(now) {
    raf = 0;
    if (!visible) return;
    if (!last) last = now;
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now; S.t += dt;
    model(dt); render(dt); updateTexts();
    raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } }
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; if (visible) kick(); }, { threshold: 0.1 }).observe(sim);

  refreshOuts();
  select(2);
  model(0); render(0.016); updateTexts();
  window.__lub = { P, S, M };
})();

/* ---------- Polish: pointer spotlight on cards ---------- */
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.querySelectorAll(".skill-card, .project-card, .upgrade-card, .vision-card").forEach(card => {
    card.addEventListener("pointermove", event => {
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - box.left}px`);
      card.style.setProperty("--my", `${event.clientY - box.top}px`);
    }, { passive: true });
  });
}

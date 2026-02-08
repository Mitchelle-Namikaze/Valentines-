// Helper
const $ = (id) => document.getElementById(id);

// Screens
const screens = {
  start: $("screen-start"),
  quote1: $("screen-quote1"),
  quote2: $("screen-quote2"),
  quote3: $("screen-quote3"),
  quote4: $("screen-quote4"),
  quote5: $("screen-quote5"),
  question: $("screen-question"),
  persist: $("screen-persist"),
  success: $("screen-success"),
};

// Controls
const bgMusic = $("bgMusic");
const startHint = $("startHint");
const startBtn = $("startBtn");

const yesBtn = $("yesBtn");
const noBtn = $("noBtn");
const yesBtn2 = $("yesBtn2");
const backBtn = $("backBtn");
const replayBtn = $("replayBtn");

// Timing (slow + readable)
const TIMINGS = {
  splashHold: 6000,   // keep your original
  quoteAuto: 9500,    // enough time for reading
};

let started = false;
let autoTimer = null;
let step = 0;
// step: 0 splash, 1 quote1, 2 quote2, 3 quote3, 4 quote4, 5 quote5, 6 question

function clearAuto() {
  if (autoTimer) clearTimeout(autoTimer);
  autoTimer = null;
}

function showScreen(key) {
  Object.values(screens).forEach((el) => {
    el.classList.remove("active");
    el.classList.add("hidden");
  });

  const el = screens[key];
  el.classList.remove("hidden");
  requestAnimationFrame(() => el.classList.add("active"));
}

function delay(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

// Premium audio fade-in
async function startAudio() {
  bgMusic.volume = 0;
  await bgMusic.play();

  let v = 0;
  const fade = setInterval(() => {
    v += 0.05;
    bgMusic.volume = Math.min(1, v);
    if (v >= 1) clearInterval(fade);
  }, 90);
}

// Tap-to-advance during quotes (not on buttons)
function bodyAdvance(e) {
  if (e.target.closest("button")) return;
  if (step >= 1 && step <= 5) goNext();
}

function goNext() {
  clearAuto();
  step += 1;

  if (step === 1) {
    showScreen("quote1");
    autoTimer = setTimeout(goNext, TIMINGS.quoteAuto);
  } else if (step === 2) {
    showScreen("quote2");
    autoTimer = setTimeout(goNext, TIMINGS.quoteAuto);
  } else if (step === 3) {
    showScreen("quote3");
    autoTimer = setTimeout(goNext, TIMINGS.quoteAuto);
  } else if (step === 4) {
    showScreen("quote4");
    autoTimer = setTimeout(goNext, TIMINGS.quoteAuto);
  } else if (step === 5) {
    showScreen("quote5");
    autoTimer = setTimeout(goNext, TIMINGS.quoteAuto);
  } else if (step === 6) {
    showScreen("question");
    clearAuto();
    document.body.removeEventListener("click", bodyAdvance);
  }
}

// Start sequence (ONE start)
async function startAll() {
  if (started) return;
  started = true;

  try {
    startHint.textContent = "Starting… ❤️";
    await startAudio();

    showScreen("start");
    step = 0;

    autoTimer = setTimeout(() => {
      goNext(); // -> quote1
      document.body.addEventListener("click", bodyAdvance);
    }, TIMINGS.splashHold);

  } catch (err) {
    started = false;
    startHint.textContent = "Tap again (browser blocked autoplay)";
  }
}

// Both trigger the same start function
document.body.addEventListener("click", startAll);
startBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  startAll();
});

// NO button tease (playful, stays near YES)
function teaseNo(e) {
  e.stopPropagation();

  const yesRect = yesBtn.getBoundingClientRect();
  const w = noBtn.offsetWidth || 90;
  const h = noBtn.offsetHeight || 45;

  const offsetX = (Math.random() * 180) - 90;
  const offsetY = (Math.random() * 100) - 50;

  let x = yesRect.left + offsetX;
  let y = yesRect.top + offsetY;

  x = Math.max(10, Math.min(window.innerWidth - w - 10, x));
  y = Math.max(10, Math.min(window.innerHeight - h - 10, y));

  noBtn.style.position = "fixed";
  noBtn.style.left = `${x}px`;
  noBtn.style.top = `${y}px`;
}

noBtn.addEventListener("mouseover", teaseNo);
noBtn.addEventListener("pointerdown", teaseNo);

// YES flow
yesBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  showScreen("persist");
});

yesBtn2.addEventListener("click", (e) => {
  e.stopPropagation();
  showScreen("success");
  burstHearts();
});

backBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  showScreen("question");
});

replayBtn.addEventListener("click", (e) => {
  e.stopPropagation();

  // Reset NO button
  noBtn.style.position = "";
  noBtn.style.left = "";
  noBtn.style.top = "";

  // Reset flow
  document.body.removeEventListener("click", bodyAdvance);
  clearAuto();
  step = 0;

  showScreen("start");
  autoTimer = setTimeout(() => {
    goNext();
    document.body.addEventListener("click", bodyAdvance);
  }, TIMINGS.splashHold);
});

// --------------------
// Hearts Background
// --------------------
const canvas = $("heartsCanvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const hearts = [];
function rand(min, max) { return Math.random() * (max - min) + min; }

function spawnHeart(x = rand(0, window.innerWidth), y = window.innerHeight + 30, big = false) {
  hearts.push({
    x, y,
    vy: rand(0.55, 1.35) * (big ? 1.25 : 1),
    vx: rand(-0.30, 0.30),
    size: rand(big ? 12 : 6, big ? 22 : 12),
    rot: rand(0, Math.PI * 2),
    vr: rand(-0.02, 0.02),
    alpha: rand(0.22, 0.55),
  });
}

function drawHeart(x, y, size, rot, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;

  const g = ctx.createLinearGradient(-size, -size, size, size);
  g.addColorStop(0, "rgba(255, 77, 109, 0.95)");
  g.addColorStop(1, "rgba(255, 143, 171, 0.70)");
  ctx.fillStyle = g;

  ctx.beginPath();
  const s = size / 16;
  ctx.moveTo(0, -10*s);
  ctx.bezierCurveTo(12*s, -22*s, 30*s, -8*s, 0, 16*s);
  ctx.bezierCurveTo(-30*s, -8*s, -12*s, -22*s, 0, -10*s);
  ctx.fill();

  ctx.restore();
}

function tick() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  if (hearts.length < 90 && Math.random() < 0.65) spawnHeart();

  for (let i = hearts.length - 1; i >= 0; i--) {
    const h = hearts[i];
    h.x += h.vx;
    h.y -= h.vy;
    h.rot += h.vr;

    drawHeart(h.x, h.y, h.size, h.rot, h.alpha);

    if (h.y < -60) hearts.splice(i, 1);
  }

  requestAnimationFrame(tick);
}
tick();

function burstHearts() {
  for (let i = 0; i < 28; i++) {
    spawnHeart(window.innerWidth / 2 + rand(-30, 30), window.innerHeight * 0.55 + rand(-30, 30), true);
  }
}

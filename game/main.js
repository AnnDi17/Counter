import {
  TICKETS,
  createRun,
  gateY,
  resizeRun,
  stageOf,
  step,
  welcomeRadius,
} from "./logic.js";

const canvas = document.querySelector("#view");
const ctx = canvas.getContext("2d");
const hud = document.querySelector("#hud");
const scoreEl = document.querySelector("#score");
const comboEl = document.querySelector("#combo");
const ticketsEl = document.querySelector("#tickets");
const bannerEl = document.querySelector("#banner");
const veil = document.querySelector("#veil");
const eyebrowEl = document.querySelector("#eyebrow");
const titleEl = document.querySelector("#title");
const leadEl = document.querySelector("#lead");
const recordEl = document.querySelector("#record");
const actEl = document.querySelector("#act");
const soundBtn = document.querySelector("#sound");
const live = document.querySelector("#live");

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const stars = Array.from({ length: 42 }, (_, index) => {
  const random = hash(index + 3);
  return {
    x: random(),
    y: random(),
    r: random() < 0.85 ? 0.8 : 1.4,
    a: 0.25 + random() * 0.55,
  };
});

const grain = document.createElement("canvas");
grain.width = 128;
grain.height = 128;
{
  const noise = grain.getContext("2d").createImageData(128, 128);
  for (let i = 0; i < noise.data.length; i += 4) {
    const value = 180 + Math.random() * 70;
    noise.data[i] = value;
    noise.data[i + 1] = value;
    noise.data[i + 2] = value;
    noise.data[i + 3] = 32;
  }
  grain.getContext("2d").putImageData(noise, 0, 0);
}
const grainPattern = ctx.createPattern(grain, "repeat");

let w = 1;
let h = 1;
let mode = "menu";
let run = null;
let best = readNumber("night-bath-best");
let clock = 0;
let last = performance.now();
let flicker = 0;
let shake = 0;
let soundOn = readFlag("night-bath-sound");
let audioCtx = null;
const pointer = { active: false, x: 0 };
const dust = [];
const pops = [];

if (best > 0) {
  recordEl.hidden = false;
  recordEl.textContent = `рекорд ${best}`;
}
paintSound();

function hash(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function readNumber(key) {
  try {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

function readFlag(key) {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function resize() {
  w = Math.max(1, window.innerWidth);
  h = Math.max(1, window.innerHeight);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (run && mode !== "menu") resizeRun(run, w, h);
}

function paintSound() {
  soundBtn.textContent = soundOn ? "звук" : "тихо";
  soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
  soundBtn.setAttribute("aria-label", soundOn ? "Звук включён" : "Звук выключен");
}

function unlockAudio() {
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function blip(freq, duration, type, gain, slide) {
  if (!soundOn || !audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slide), now + duration);
  amp.gain.setValueAtTime(gain, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(amp);
  amp.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function sync() {
  const tickets = run ? run.tickets : TICKETS;
  scoreEl.textContent = String(run ? run.score : 0);
  comboEl.textContent = run && run.combo > 1 ? `×${run.combo}` : "";
  ticketsEl.replaceChildren();
  for (let i = 0; i < TICKETS; i++) {
    const mark = document.createElement("span");
    mark.className = i < tickets ? "ticket" : "ticket spent";
    ticketsEl.appendChild(mark);
  }
  ticketsEl.setAttribute("aria-label", `Билеты: ${tickets} из ${TICKETS}`);
  if (run && run.bannerLeft > 0 && run.banner) {
    bannerEl.hidden = false;
    bannerEl.textContent = run.banner;
  } else {
    bannerEl.hidden = true;
  }
}

function begin() {
  run = createRun(w, h);
  const sway = reduce ? 0 : Math.sin(clock * 0.55) * Math.min(70, w * 0.12);
  run.lanternX = Math.max(28, Math.min(w - 28, w * 0.5 + sway));
  mode = "play";
  pointer.active = false;
  flicker = 0;
  shake = 0;
  pops.length = 0;
  veil.classList.add("hidden");
  hud.hidden = false;
  bannerEl.hidden = true;
  sync();
  unlockAudio();
}

function finish() {
  const previous = best;
  if (run.score > best) {
    best = run.score;
    try {
      localStorage.setItem("night-bath-best", String(best));
    } catch {
      /* private mode */
    }
  }
  const guests = run.welcomed + run.refused;
  eyebrowEl.textContent = "ночь кончилась";
  titleEl.textContent = "Фонарь погас";
  let line = `${run.score} огней · гостей ${guests}`;
  if (run.score > previous && run.score > 0) line += " · рекорд";
  else if (previous > 0) line += ` · рекорд ${previous}`;
  leadEl.textContent = line;
  recordEl.hidden = true;
  actEl.textContent = "Ещё ночь";
  veil.classList.remove("hidden");
  live.textContent = `Фонарь погас. ${run.score} огней.`;
  blip(440, 0.16, "sine", 0.04, 220);
  window.setTimeout(() => blip(220, 0.28, "sine", 0.04, 110), 140);
}

function onEvents(events) {
  for (const event of events) {
    if (event.type === "miss") {
      flicker = 0.45;
      shake = 1;
      blip(170, 0.12, "triangle", 0.045, 80);
      pops.push({
        x: event.x,
        y: event.y - 20,
        text: event.kind === "pale" ? "впустил" : "ушёл",
        life: 0.8,
        color: "#f0c2b4",
      });
    } else {
      blip(event.type === "refuse" ? 340 : 520, 0.18, "sine", 0.04, event.type === "refuse" ? 520 : 790);
      burst(event.x, event.y, event.type === "refuse" ? "#e6c36a" : "#ffd7a8");
      pops.push({
        x: event.x,
        y: event.y - 24,
        text: `+${event.points}`,
        life: 0.7,
        color: "#f6f1e6",
      });
    }
  }
}

function burst(x, y, color) {
  if (reduce) return;
  for (let i = 0; i < 10; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 24 + Math.random() * 80;
    dust.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 30,
      life: 0.55,
      max: 0.55,
      r: 1.4 + Math.random() * 1.8,
      color,
      kind: "spark",
    });
  }
}

function updateDust(dt, gy) {
  const stage = stageOf(w);
  const smokeY = gy - Math.min(150, h * 0.18) - 18;
  if (!reduce && dust.filter((item) => item.kind === "smoke").length < 18 && Math.random() < 0.55) {
    dust.push({
      x: stage.left + stage.width * 0.64 + 7,
      y: smokeY,
      vx: -8 + Math.random() * 10,
      vy: -16 - Math.random() * 14,
      life: 1.3,
      max: 1.3,
      r: 4 + Math.random() * 6,
      color: "rgba(210, 216, 224, 0.35)",
      kind: "smoke",
    });
  }
  if (mode === "play" && run && !reduce && Math.random() < 0.4) {
    dust.push({
      x: run.lanternX + (Math.random() - 0.5) * 24,
      y: gy - 16,
      vx: (Math.random() - 0.5) * 10,
      vy: -18 - Math.random() * 10,
      life: 0.9,
      max: 0.9,
      r: 2 + Math.random() * 2,
      color: "rgba(255, 214, 160, 0.45)",
      kind: "steam",
    });
  }
  for (let i = dust.length - 1; i >= 0; i--) {
    const item = dust[i];
    item.life -= dt;
    item.x += item.vx * dt;
    item.y += item.vy * dt;
    if (item.life <= 0) dust.splice(i, 1);
  }
  for (let i = pops.length - 1; i >= 0; i--) {
    pops[i].life -= dt;
    pops[i].y -= 18 * dt;
    if (pops[i].life <= 0) pops.splice(i, 1);
  }
}

function drawSky(gy) {
  const sky = ctx.createLinearGradient(0, 0, 0, gy);
  sky.addColorStop(0, "#070b14");
  sky.addColorStop(0.55, "#152238");
  sky.addColorStop(1, "#2a3d58");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, gy);
  for (const star of stars) {
    ctx.globalAlpha = star.a;
    ctx.fillStyle = "#f4efe2";
    ctx.beginPath();
    ctx.arc(star.x * w, star.y * gy * 0.85, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(gy) {
  const x = Math.min(w - 108, Math.max(56, w * 0.72));
  const y = Math.max(36, Math.min(64, gy * 0.26));
  const r = 22;
  const halo = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.4);
  halo.addColorStop(0, "rgba(240, 224, 186, 0.22)");
  halo.addColorStop(1, "rgba(240, 224, 186, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.4, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createRadialGradient(x - 7, y - 8, 2, x, y, r);
  body.addColorStop(0, "#fff8ea");
  body.addColorStop(0.62, "#f0ddb8");
  body.addColorStop(1, "#c9b08a");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(150, 116, 78, 0.22)";
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 1, 6, 3.4, 0.6, 0, Math.PI * 2);
  ctx.ellipse(x - 1, y + 8, 3.2, 2, -0.4, 0, Math.PI * 2);
  ctx.fill();
}

function roofY(gy, x, stage) {
  const left = stage.left + stage.width * 0.1;
  const peak = stage.left + stage.width * 0.5;
  const right = stage.left + stage.width * 0.9;
  const base = gy - 78;
  const top = gy - Math.min(150, h * 0.18);
  if (x <= peak) return base + ((top - base) * (x - left)) / (peak - left);
  return top + ((base - top) * (x - peak)) / (right - peak);
}

function drawWindow(x, y, lit) {
  if (!lit) {
    ctx.fillStyle = "#0d141c";
    ctx.fillRect(x, y, 16, 18);
    return;
  }
  ctx.fillStyle = "#2c2418";
  ctx.fillRect(x - 1, y - 1, 18, 20);
  const glow = ctx.createRadialGradient(x + 8, y + 7, 1, x + 8, y + 9, 14);
  glow.addColorStop(0, "rgba(255, 226, 176, 0.95)");
  glow.addColorStop(1, "rgba(232, 148, 62, 0.2)");
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, 16, 18);
}

function drawSoot(x, y, index) {
  const bob = reduce ? 0 : Math.sin(clock * 2.2 + index) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  const body = ctx.createRadialGradient(-3, -4, 1, 0, 0, 11);
  body.addColorStop(0, "#32363f");
  body.addColorStop(1, "#07080b");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f7f3ea";
  ctx.beginPath();
  ctx.arc(-3.1, -1, 2.2, 0, Math.PI * 2);
  ctx.arc(3.2, -1, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1a120c";
  ctx.beginPath();
  ctx.arc(-3.1, -0.8, 0.8, 0, Math.PI * 2);
  ctx.arc(3.2, -0.8, 0.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShores(gy, stage) {
  ctx.fillStyle = "#101820";
  if (stage.left > 12) {
    ctx.beginPath();
    ctx.moveTo(0, gy + 2);
    ctx.lineTo(0, gy - 36);
    ctx.quadraticCurveTo(stage.left * 0.55, gy - 8, stage.left + 8, gy + 2);
    ctx.fill();
  }
  if (stage.right < w - 12) {
    ctx.beginPath();
    ctx.moveTo(w, gy + 2);
    ctx.lineTo(w, gy - 48);
    ctx.quadraticCurveTo((stage.right + w) / 2, gy - 10, stage.right - 8, gy + 2);
    ctx.fill();
  }
}

function drawHouse(gy, stage) {
  const x0 = stage.left;
  const hw = stage.width;
  const at = (t) => x0 + hw * t;
  ctx.fillStyle = "#121922";
  ctx.beginPath();
  ctx.moveTo(at(0.02), gy);
  ctx.lineTo(at(0.08), gy - 58);
  ctx.lineTo(at(0.28), gy);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(at(0.72), gy);
  ctx.lineTo(at(0.9), gy - 70);
  ctx.lineTo(at(0.98), gy);
  ctx.fill();

  ctx.fillStyle = "#1b2633";
  ctx.fillRect(at(0.16), gy - 88, hw * 0.68, 88);

  const peak = gy - Math.min(150, h * 0.18);
  ctx.fillStyle = "#101820";
  ctx.beginPath();
  ctx.moveTo(at(0.1), gy - 78);
  ctx.lineTo(at(0.5), peak);
  ctx.lineTo(at(0.9), gy - 78);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(236, 220, 188, 0.2)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#0e141c";
  ctx.fillRect(at(0.64), peak - 20, 14, 26);

  const windows = [0.22, 0.32, 0.68, 0.78];
  for (let row = 0; row < 2; row++) {
    windows.forEach((t, col) => {
      drawWindow(at(t), gy - 64 + row * 26, (row + col) % 3 !== 1);
    });
  }

  for (const [t, index] of [[0.4, 0], [0.48, 1], [0.56, 2]]) {
    drawSoot(at(t), roofY(gy, at(t), stage) - 8, index);
  }
}

function drawWater(gy, lx, radius, stage) {
  const wash = ctx.createLinearGradient(0, gy, 0, h);
  wash.addColorStop(0, "#163044");
  wash.addColorStop(0.35, "#0c1c2a");
  wash.addColorStop(1, "#070e16");
  ctx.fillStyle = wash;
  ctx.fillRect(0, gy, w, h - gy);

  ctx.strokeStyle = "rgba(186, 214, 224, 0.16)";
  ctx.lineWidth = 1;
  const bands = 12;
  for (let i = 0; i < bands; i++) {
    const y = gy + 18 + ((h - gy - 24) * i) / bands;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 10) {
      const wave = reduce ? 0 : Math.sin(x * 0.02 + clock * 1.3 + i * 0.7) * 2.2;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(lx, gy + 110);
  ctx.scale(1, 2.4);
  const reflection = ctx.createRadialGradient(0, 0, 4, 0, 0, radius);
  reflection.addColorStop(0, "rgba(255, 196, 120, 0.28)");
  reflection.addColorStop(1, "rgba(255, 196, 120, 0)");
  ctx.fillStyle = reflection;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  for (const t of [0.22, 0.32, 0.68, 0.78]) {
    const x = stage.left + stage.width * t + 8;
    const glow = ctx.createRadialGradient(x, gy + 28, 1, x, gy + 36, 16);
    glow.addColorStop(0, "rgba(255, 196, 120, 0.18)");
    glow.addColorStop(1, "rgba(255, 196, 120, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(x, gy + 34, 7, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTrain(gy, lx, radius) {
  const period = 52;
  const local = clock % period;
  if (local > 18) return;
  const travel = local / 18;
  const x = -70 + (w + 120) * travel;
  const y = gy + 18;
  if (x < lx + radius + 12 && x + 52 > lx - radius - 12) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#101820";
  ctx.beginPath();
  ctx.roundRect(0, 0, 52, 8, 2);
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = "rgba(255, 214, 150, 0.8)";
    ctx.fillRect(6 + i * 15, 2, 7, 4);
  }
  ctx.restore();
}

function drawDoor(lx, gy, radius) {
  const left = lx - radius;
  const right = lx + radius;
  const sway = reduce ? 0 : Math.sin(clock * 1.3) * 1.5;
  ctx.fillStyle = "rgba(122, 36, 32, 0.94)";
  ctx.beginPath();
  ctx.roundRect(left + 8, gy - 66, Math.max(12, radius - 14), 34 + sway, 2);
  ctx.roundRect(lx + 4, gy - 66, Math.max(12, radius - 14), 34 - sway, 2);
  ctx.fill();

  ctx.strokeStyle = "#3a2b22";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(left, gy - 2);
  ctx.lineTo(left, gy - 74);
  ctx.lineTo(right, gy - 74);
  ctx.lineTo(right, gy - 2);
  ctx.stroke();
  ctx.fillStyle = "#4a3428";
  ctx.fillRect(left - 8, gy - 80, radius * 2 + 16, 10);

  const pool = ctx.createRadialGradient(lx, gy, 4, lx, gy, radius);
  pool.addColorStop(0, "rgba(255, 206, 130, 0.55)");
  pool.addColorStop(1, "rgba(255, 206, 130, 0)");
  ctx.fillStyle = pool;
  ctx.fillRect(left, gy - 8, radius * 2, 18);
}

function drawShaft(lx, gy, radius) {
  const dim = flicker > 0 ? 0.45 : 1;
  const shaft = ctx.createLinearGradient(lx, gy, lx, h);
  shaft.addColorStop(0, `rgba(255, 186, 90, ${0.4 * dim})`);
  shaft.addColorStop(0.4, `rgba(255, 168, 74, ${0.16 * dim})`);
  shaft.addColorStop(1, "rgba(255, 150, 60, 0)");
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(lx - radius, gy);
  ctx.lineTo(lx + radius, gy);
  ctx.lineTo(lx + radius * 0.42, h);
  ctx.lineTo(lx - radius * 0.42, h);
  ctx.closePath();
  ctx.fill();
}

function drawWarm(spirit) {
  const r = spirit.r;
  const tall = spirit.shape === "tall";
  const rx = tall ? r * 0.62 : r * (spirit.shape === "small" ? 0.82 : 0.96);
  const ry = tall ? r * 1.15 : r * 0.9;
  const body = ctx.createRadialGradient(-rx * 0.35, -ry * 0.42, rx * 0.08, 0, 0, Math.max(rx, ry));
  body.addColorStop(0, spirit.light);
  body.addColorStop(0.55, spirit.color);
  body.addColorStop(1, spirit.shade);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  if (tall) {
    ctx.fillStyle = "#6d8f5c";
    ctx.beginPath();
    ctx.ellipse(-2, -ry - 1, r * 0.34, r * 0.16, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#9dbe78";
    ctx.beginPath();
    ctx.ellipse(6, -ry + 3, r * 0.2, r * 0.1, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  const eyeY = -ry * 0.08;
  const eyeX = rx * 0.32;
  ctx.fillStyle = "#fffaf3";
  ctx.beginPath();
  ctx.arc(-eyeX, eyeY, 3.2, 0, Math.PI * 2);
  ctx.arc(eyeX, eyeY, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#24160f";
  ctx.beginPath();
  ctx.arc(-eyeX + 0.4, eyeY + 0.3, 1.25, 0, Math.PI * 2);
  ctx.arc(eyeX + 0.4, eyeY + 0.3, 1.25, 0, Math.PI * 2);
  ctx.fill();
}

function drawMask(spirit, alarmed) {
  const r = spirit.r;
  const body = ctx.createLinearGradient(0, -r * 1.3, 0, r);
  body.addColorStop(0, "#2c303a");
  body.addColorStop(0.45, "#14161c");
  body.addColorStop(1, "#08090c");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.12, r * 0.5, r * 1.05, 0, 0, Math.PI * 2);
  ctx.fill();
  const mask = ctx.createRadialGradient(-r * 0.12, -r * 0.5, 2, 0, -r * 0.32, r * 0.5);
  mask.addColorStop(0, "#fffdf8");
  mask.addColorStop(1, spirit.mask || "#e6e1d8");
  ctx.fillStyle = mask;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.32, r * 0.38, r * 0.46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1a120e";
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.24, r * 0.14, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!reduce) {
    for (let i = 0; i < 4; i++) {
      const angle = clock * 1.4 + i * 1.57;
      ctx.fillStyle = "rgba(230, 195, 106, 0.9)";
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * r, Math.sin(angle) * r * 0.5 - r * 0.05, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (alarmed) {
    ctx.strokeStyle = "rgba(196, 70, 58, 0.95)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.85, r * 1.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawSpirit(spirit, lx, radius) {
  const bob = reduce ? 0 : Math.sin(clock * 2 + spirit.phase) * 2;
  const inside = Math.abs(spirit.x - lx) <= radius;
  ctx.save();
  ctx.translate(spirit.x, spirit.y + bob);
  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  ctx.beginPath();
  ctx.ellipse(0, spirit.r * 0.95, spirit.r * 0.9, spirit.r * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  if (spirit.shape === "mask") drawMask(spirit, inside);
  else drawWarm(spirit);
  ctx.restore();

  if (!spirit.warn) return;
  ctx.font = "600 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const width = ctx.measureText(spirit.warn).width;
  const y = spirit.y + bob - spirit.r - 18;
  ctx.fillStyle = "rgba(8, 10, 14, 0.75)";
  ctx.beginPath();
  ctx.roundRect(spirit.x - width / 2 - 8, y - 11, width + 16, 22, 11);
  ctx.fill();
  ctx.fillStyle = "#f6f1e6";
  ctx.fillText(spirit.warn, spirit.x, y);
}

function drawLantern(lx, gy) {
  const dim = flicker > 0 ? 0.35 + Math.abs(Math.sin(clock * 36)) * 0.4 : 1;
  const y = gy - 42;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const glow = ctx.createRadialGradient(lx, y, 2, lx, y, 54);
  glow.addColorStop(0, `rgba(255, 220, 160, ${0.55 * dim})`);
  glow.addColorStop(0.4, `rgba(255, 160, 70, ${0.18 * dim})`);
  glow.addColorStop(1, "rgba(255, 120, 40, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, y, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "rgba(232, 208, 160, 0.7)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(lx, gy - 80);
  ctx.lineTo(lx, y - 16);
  ctx.stroke();

  const paper = ctx.createLinearGradient(lx - 12, y, lx + 12, y);
  paper.addColorStop(0, "#a85a28");
  paper.addColorStop(0.35, "#ffd9a0");
  paper.addColorStop(1, "#c46a32");
  ctx.fillStyle = paper;
  ctx.beginPath();
  ctx.roundRect(lx - 12, y - 16, 24, 32, 8);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 244, 214, ${0.85 * dim})`;
  ctx.beginPath();
  ctx.ellipse(lx, y, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawDust() {
  for (const item of dust) {
    ctx.globalAlpha = Math.max(0, item.life / item.max);
    if (item.kind === "spark") {
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const puff = ctx.createRadialGradient(item.x, item.y, 0, item.x, item.y, item.r);
      puff.addColorStop(0, item.color);
      puff.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = puff;
      ctx.beginPath();
      ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  ctx.font = "600 16px Georgia, serif";
  ctx.textAlign = "center";
  for (const pop of pops) {
    ctx.globalAlpha = Math.max(0, pop.life / 0.8);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.globalAlpha = 1;
}

function drawScenery(gy, stage) {
  const samples = [
    { x: 0.24, y: 0.16, shape: "round", color: "#e2a15c", light: "#ffd7a8", shade: "#8a4e2a", r: 20, phase: 0.4, warn: "" },
    { x: 0.78, y: 0.34, shape: "mask", color: "#1c1e24", light: "#3a3e48", shade: "#0c0d11", mask: "#f4f1ea", r: 24, phase: 2.1, warn: "мимо" },
    { x: 0.42, y: 0.48, shape: "tall", color: "#d7c4a4", light: "#f4ead4", shade: "#7a6548", r: 22, phase: 1.2, warn: "" },
  ];
  for (const sample of samples) {
    const drift = reduce ? 0 : (clock * 0.012) % 0.18;
    drawSpirit(
      {
        ...sample,
        x: stage.left + sample.x * stage.width,
        y: gy + (h - gy) * ((sample.y + drift) % 0.62),
        warn: sample.warn,
        mask: sample.mask || "",
      },
      -999,
      1,
    );
  }
}

function lanternX(gy) {
  if (run && mode !== "menu") return run.lanternX;
  const sway = reduce ? 0 : Math.sin(clock * 0.55) * Math.min(70, w * 0.12);
  return w * 0.5 + sway;
}

function draw() {
  const gy = gateY(h);
  const stage = stageOf(w);
  const radius = welcomeRadius(w);
  const lx = lanternX(gy);
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  if (shake > 0.05 && !reduce) {
    const magnitude = shake * 5;
    ctx.translate((Math.random() - 0.5) * magnitude, (Math.random() - 0.5) * magnitude);
  }
  drawSky(gy);
  drawMoon(gy);
  drawShores(gy, stage);
  drawHouse(gy, stage);
  drawWater(gy, lx, radius, stage);
  drawTrain(gy, lx, radius);
  drawShaft(lx, gy, radius);
  if (mode === "menu") drawScenery(gy, stage);
  else if (run) {
    const spirits = [...run.spirits].sort((a, b) => a.y - b.y);
    for (const spirit of spirits) drawSpirit(spirit, lx, radius);
  }
  drawDoor(lx, gy, radius);
  drawLantern(lx, gy);
  drawDust();
  if (grainPattern) {
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = grainPattern;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function frame(now) {
  let dt = (now - last) / 1000;
  last = now;
  if (!Number.isFinite(dt) || dt <= 0) dt = 0;
  if (dt > 0.1) dt = 0.1;
  clock += dt;
  if (flicker > 0) flicker = Math.max(0, flicker - dt);
  if (shake > 0) shake = Math.max(0, shake - dt * 1.6);

  const gy = gateY(h);
  if (mode === "play" && run) {
    const input = pointer.active ? { lanternX: pointer.x } : { lanternX: null };
    const events = step(run, input, dt, Math.random);
    onEvents(events);
    sync();
    if (run.over) {
      mode = "over";
      finish();
    }
  }
  updateDust(dt, gy);
  draw();
  requestAnimationFrame(frame);
}

function pointX(event) {
  const rect = canvas.getBoundingClientRect();
  return event.clientX - rect.left;
}

canvas.addEventListener("pointerdown", (event) => {
  if (mode !== "play") return;
  if (event.cancelable) event.preventDefault();
  pointer.active = true;
  pointer.x = pointX(event);
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener("pointermove", (event) => {
  if (!pointer.active || mode !== "play") return;
  pointer.x = pointX(event);
});
function release(event) {
  pointer.active = false;
  if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
}
canvas.addEventListener("pointerup", release);
canvas.addEventListener("pointercancel", release);

addEventListener("keydown", (event) => {
  if (event.target instanceof HTMLButtonElement) return;
  if (mode !== "play") {
    if (event.key === "Enter") begin();
    return;
  }
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  const delta = event.key === "ArrowLeft" ? -28 : 28;
  const stage = stageOf(w);
  const inset = Math.min(28, stage.width * 0.12);
  run.lanternX = Math.max(stage.left + inset, Math.min(stage.right - inset, run.lanternX + delta));
});

actEl.addEventListener("click", () => {
  if (mode === "play") return;
  begin();
});

soundBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  paintSound();
  try {
    localStorage.setItem("night-bath-sound", soundOn ? "1" : "0");
  } catch {
    /* private mode */
  }
  if (soundOn) unlockAudio();
});

addEventListener("resize", resize);
resize();
sync();
requestAnimationFrame(frame);

if (new URLSearchParams(location.search).has("debug")) {
  Object.defineProperty(window, "__night", {
    value: {
      begin,
      get mode() {
        return mode;
      },
      get run() {
        return run;
      },
      kill() {
        if (!run) begin();
        run.tickets = 1;
        run.taught = true;
        run.invuln = 0;
        run.spawnIn = 100;
        run.spirits = [
          {
            id: 999,
            kind: "warm",
            x: 24,
            y: gateY(run.h) + 0.4,
            r: 20,
            phase: Math.PI,
            color: "#e2a15c",
            light: "#ffd7a8",
            shade: "#8a4e2a",
            shape: "round",
            mask: "",
            warn: "",
          },
        ];
        step(run, { lanternX: run.lanternX }, 0.08, Math.random);
        if (run.over) {
          mode = "over";
          finish();
          sync();
        }
      },
    },
  });
}

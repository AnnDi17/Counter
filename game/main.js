import {
  LANTERNS,
  board,
  createRun,
  dropCoal,
  exits,
  go,
  grabCoal,
  journal,
  placeName,
  pull,
  questLine,
  seat,
  stageOf,
  takeDumpling,
  tick,
  wash,
} from "./logic.js";

const canvas = document.querySelector("#view");
const ctx = canvas.getContext("2d");
const hud = document.querySelector("#hud");
const questEl = document.querySelector("#quest");
const lampsEl = document.querySelector("#lamps");
const itemsEl = document.querySelector("#items");
const bannerEl = document.querySelector("#banner");
const exitsEl = document.querySelector("#exits");
const logEl = document.querySelector("#log");
const stepsEl = document.querySelector("#steps");
const logBtn = document.querySelector("#logbtn");
const veil = document.querySelector("#veil");
const eyebrowEl = document.querySelector("#eyebrow");
const titleEl = document.querySelector("#title");
const leadEl = document.querySelector("#lead");
const recordEl = document.querySelector("#record");
const actEl = document.querySelector("#act");
const soundBtn = document.querySelector("#sound");
const live = document.querySelector("#live");

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const stars = Array.from({ length: 36 }, (_, index) => {
  const random = hash(index + 11);
  return { x: random(), y: random(), a: 0.25 + random() * 0.5, r: random() < 0.8 ? 0.8 : 1.3 };
});

const SPOTS = {
  wheel: { nx: -0.32, ny: -0.15 },
  boot: { nx: 0.22, ny: 0.02 },
  slip: { nx: 0.02, ny: 0.42 },
  lump: { nx: -0.08, ny: 0.12 },
  ridge: { nx: 0.38, ny: -0.28 },
};

let w = 1;
let h = 1;
let mode = "intro";
let run = createRun();
let clock = 0;
let last = performance.now();
let selected = null;
let drag = null;
let pointer = null;
let soundOn = false;
let audioCtx = null;
let cleared = false;
try {
  cleared = localStorage.getItem("night-bath-clear") === "1";
  soundOn = localStorage.getItem("night-bath-sound") === "1";
} catch {
  /* private mode */
}

if (cleared) {
  recordEl.hidden = false;
  recordEl.textContent = "прошлая ночь дошла до лодки";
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

function resize() {
  w = Math.max(1, window.innerWidth);
  h = Math.max(1, window.innerHeight);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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

function blip(freq, duration, slide) {
  if (!soundOn || !audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slide), now + duration);
  amp.gain.setValueAtTime(0.04, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(amp);
  amp.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function view() {
  const stage = stageOf(w);
  return { stage, floor: h - 108 };
}

function sync() {
  const playing = mode === "play";
  hud.hidden = !playing;
  exitsEl.hidden = !playing;
  if (!playing) return;
  questEl.textContent = `${placeName(run.place)} · ${questLine(run)}`;
  lampsEl.replaceChildren();
  for (let i = 0; i < LANTERNS; i++) {
    const lamp = document.createElement("span");
    lamp.className = i < run.lanterns ? "lamp" : "lamp spent";
    lampsEl.appendChild(lamp);
  }
  lampsEl.setAttribute("aria-label", `Фонари: ${run.lanterns} из ${LANTERNS}`);
  itemsEl.replaceChildren();
  const chips = [];
  if (run.token) chips.push("билет");
  if (run.slip) chips.push("имя");
  if (run.dumpling) chips.push("пампушка");
  if (run.bell) chips.push("пустая вода");
  for (const label of chips) {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = label;
    itemsEl.appendChild(chip);
  }
  if (run.bannerLeft > 0 && run.banner) {
    bannerEl.hidden = false;
    bannerEl.textContent = run.banner;
  } else bannerEl.hidden = true;
  exitsEl.replaceChildren();
  for (const id of exits(run)) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = placeName(id);
    button.addEventListener("click", () => travel(id));
    exitsEl.appendChild(button);
  }
  if (!logEl.hidden) paintLog();
}

function paintLog() {
  const { steps } = journal(run);
  stepsEl.replaceChildren();
  for (const step of steps) {
    const item = document.createElement("li");
    item.textContent = step.text;
    if (step.done) item.className = "done";
    stepsEl.appendChild(item);
  }
}

function travel(place) {
  const before = run.place;
  go(run, place);
  if (run.place !== before) {
    selected = null;
    drag = null;
    blip(420, 0.08, 560);
  }
  sync();
}

function begin() {
  run = createRun();
  go(run, "boiler");
  mode = "play";
  selected = null;
  drag = null;
  veil.classList.add("hidden");
  logEl.hidden = true;
  logBtn.setAttribute("aria-expanded", "false");
  unlockAudio();
  sync();
  live.textContent = questLine(run);
}

function finish() {
  mode = "over";
  if (run.ending === "home") {
    eyebrowEl.textContent = "рассвет";
    titleEl.textContent = "Имя на месте";
    leadEl.textContent = `Лодка отходит. На билете снова чернила. Огней пути: ${run.score}.`;
    try { localStorage.setItem("night-bath-clear", "1"); } catch { /* private */ }
    blip(520, 0.2, 780);
  } else {
    eyebrowEl.textContent = "ночь закрылась";
    titleEl.textContent = "Фонари погасли";
    leadEl.textContent = "До лодки дело не дошло. Имя так и осталось в иле.";
    blip(220, 0.25, 110);
  }
  recordEl.hidden = true;
  actEl.textContent = "Ещё ночь";
  bannerEl.hidden = true;
  selected = null;
  veil.classList.remove("hidden");
  hud.hidden = true;
  exitsEl.hidden = true;
  logEl.hidden = true;
  live.textContent = titleEl.textContent;
}

function noteResult(result) {
  if (result && run.ending) finish();
  else sync();
}

function playTop() {
  if (hud.hidden) return 150;
  return Math.max(176, Math.ceil(hud.getBoundingClientRect().bottom) + 18);
}

function layoutBoiler(frame) {
  const { stage } = frame;
  const cx = stage.left + stage.width / 2;
  const top = playTop();
  return {
    furnace: { x: cx - 88, y: top + 86, w: 176, h: 168 },
    gutter: { x: stage.left + 22, y: Math.min(top + 352, h - 196), w: stage.width - 44, h: 36 },
    coal: { x: stage.left + 74, y: top + 64, r: 26 },
  };
}

function layoutHall(frame) {
  const { stage, floor } = frame;
  const gap = 10;
  const width = (stage.width - 28 - gap * 2) / 3;
  const y = Math.max(348, Math.min(floor - 200, 430));
  const left = stage.left + 14;
  const slot = (stage.width * 0.74) / 4;
  return {
    baths: {
      heat: { x: left, y, w: width, h: 92, label: "Жар" },
      herb: { x: left + width + gap, y, w: width, h: 92, label: "Травы" },
      quiet: { x: left + (width + gap) * 2, y, w: width, h: 92, label: "Пустая" },
    },
    gold: { x: stage.left + stage.width * 0.88, y: playTop() + 48, r: 26, label: "Золото" },
    guests: run.guests.map((guest, index) => ({
      id: guest.id,
      x: stage.left + 8 + index * slot,
      y: playTop(),
      w: slot - 4,
      h: 92,
    })),
  };
}

function layoutTub(frame) {
  const { stage, floor } = frame;
  return {
    cx: stage.left + stage.width / 2,
    cy: floor * 0.58,
    rx: stage.width * 0.4,
    ry: Math.min(150, floor * 0.24),
  };
}

function objectPoint(tub, id) {
  const spot = SPOTS[id];
  return { x: tub.cx + spot.nx * tub.rx, y: tub.cy + spot.ny * tub.ry };
}

function inTub(px, py, tub) {
  const dx = (px - tub.cx) / tub.rx;
  const dy = (py - tub.cy) / tub.ry;
  return dx * dx + dy * dy <= 1;
}

function hitRect(px, py, rect) {
  return px >= rect.x && py >= rect.y && px < rect.x + rect.w && py < rect.y + rect.h;
}

function hitCircle(px, py, circle) {
  const dx = px - circle.x;
  const dy = py - circle.y;
  return dx * dx + dy * dy <= circle.r * circle.r;
}

function pointerDown(px, py) {
  if (mode !== "play" || run.ending) return;
  pointer = { x: px, y: py };
  const frame = view();
  if (run.place === "boiler") {
    const box = layoutBoiler(frame);
    if (run.coalReady && hitCircle(px, py, box.coal)) {
      if (grabCoal(run).ok) {
        drag = { kind: "coal", x: px, y: py };
        blip(180, 0.06, 240);
      }
    }
  } else if (run.place === "hall") {
    const box = layoutHall(frame);
    const guest = box.guests.find((item) => hitRect(px, py, item) && !run.guests.find((g) => g.id === item.id).seated);
    if (guest) {
      selected = guest.id;
      drag = { kind: "guest", id: guest.id, x: px, y: py };
    }
  } else if (run.place === "tub" && run.tub) {
    const tub = layoutTub(frame);
    const found = [...run.tub].reverse().find((item) => {
      if (item.out) return false;
      const at = objectPoint(tub, item.id);
      return hitCircle(px, py, { x: at.x, y: at.y, r: 28 });
    });
    if (found) drag = { kind: "junk", id: found.id, x: px, y: py };
    else if (inTub(px, py, tub)) {
      wash(run);
      blip(340, 0.1, 480);
    }
  } else if (run.place === "kitchen") {
    const plate = dumplingPlate(frame);
    if (hitCircle(px, py, plate)) {
      if (takeDumpling(run).ok) blip(480, 0.12, 640);
    }
  } else if (run.place === "dock") {
    const boat = boatRect(frame);
    if (hitRect(px, py, boat)) {
      const result = board(run);
      if (result.ok) {
        blip(520, 0.18, 760);
        if (!run.depart) run.depart = clock;
      }
    }
  }
  if (run.ending) finish();
  else sync();
}

function pointerUp(px, py) {
  if (mode !== "play" || !drag) {
    drag = null;
    pointer = null;
    return;
  }
  const frame = view();
  if (drag.kind === "coal") {
    const box = layoutBoiler(frame);
    const zone = hitRect(px, py, box.furnace) ? "furnace" : hitRect(px, py, box.gutter) ? "gutter" : "floor";
    const result = dropCoal(run, zone);
    if (result.ok && zone === "furnace") blip(140, 0.12, 90);
    if (run.ending) finish();
  } else if (drag.kind === "guest") {
    const box = layoutHall(frame);
    let bath = null;
    for (const [id, rect] of Object.entries(box.baths)) {
      if (hitRect(px, py, rect)) bath = id;
    }
    if (!bath && hitCircle(px, py, box.gold)) bath = "gold";
    if (bath) {
      const result = seat(run, drag.id, bath);
      if (result.result === "seated" || result.result === "follow") blip(480, 0.1, 620);
      if (result.result === "wrong" || result.result === "shut") blip(160, 0.12, 90);
      if (run.ending) finish();
      else selected = result.result === "seated" || result.result === "follow" ? null : drag.id;
    }
  } else if (drag.kind === "junk") {
    const tub = layoutTub(frame);
    const result = pull(run, drag.id, !inTub(px, py, tub));
    if (result.ok) blip(result.result === "slip" ? 620 : 400, 0.14, result.result === "slip" ? 880 : 560);
    if (!result.ok && result.reason === "flesh") blip(150, 0.1, 80);
    if (run.ending) finish();
  }
  drag = null;
  pointer = null;
  if (mode === "play") sync();
}

function dumplingPlate(frame) {
  return { x: frame.stage.left + frame.stage.width * 0.68, y: playTop() + 128, r: 36 };
}

function boatRect(frame) {
  const { stage, floor } = frame;
  return { x: stage.left + stage.width * 0.3, y: floor * 0.5, w: stage.width * 0.42, h: 88 };
}

const FACE = '"Liberation Serif", "DejaVu Serif", Georgia, serif';

function label(text, x, y) {
  ctx.font = `600 14px ${FACE}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const width = ctx.measureText(text).width;
  ctx.fillStyle = "rgba(8, 10, 14, 0.75)";
  ctx.beginPath();
  ctx.roundRect(x - width / 2 - 8, y - 12, width + 16, 24, 12);
  ctx.fill();
  ctx.fillStyle = "#f6f1e6";
  ctx.fillText(text, x, y);
}

function drawSky(floor) {
  const sky = ctx.createLinearGradient(0, 0, 0, floor);
  sky.addColorStop(0, "#070b14");
  sky.addColorStop(1, "#24344c");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  for (const star of stars) {
    ctx.globalAlpha = star.a;
    ctx.fillStyle = "#f4efe2";
    ctx.beginPath();
    ctx.arc(star.x * w, 24 + star.y * 90, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const mx = Math.min(w - 120, w * 0.78);
  const glow = ctx.createRadialGradient(mx, 78, 8, mx, 78, 70);
  glow.addColorStop(0, "rgba(240, 224, 186, 0.35)");
  glow.addColorStop(1, "rgba(240, 224, 186, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(mx, 78, 70, 0, Math.PI * 2);
  ctx.fill();
  const moon = ctx.createRadialGradient(mx - 6, 70, 2, mx, 78, 22);
  moon.addColorStop(0, "#fff8ea");
  moon.addColorStop(1, "#d9c29a");
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(mx, 78, 22, 0, Math.PI * 2);
  ctx.fill();
}

function drawSoot(x, y, index) {
  const bob = reduce ? 0 : Math.sin(clock * 2 + index) * 2;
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
  ctx.arc(-3, -1, 2.1, 0, Math.PI * 2);
  ctx.arc(3.1, -1, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCoal(x, y, r) {
  const body = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, 2, x, y, r);
  body.addColorStop(0, "#5a4038");
  body.addColorStop(0.7, "#1a120e");
  body.addColorStop(1, "#0c0908");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 150, 60, 0.85)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.45, 0.4, 2.2);
  ctx.moveTo(x - r * 0.2, y + r * 0.1);
  ctx.lineTo(x + r * 0.35, y + r * 0.2);
  ctx.stroke();
}

function drawHouse(stage, floor) {
  const x0 = stage.left;
  const hw = stage.width;
  const at = (t) => x0 + hw * t;
  const base = Math.min(250, floor * 0.42);
  ctx.fillStyle = "#1b2633";
  ctx.fillRect(at(0.12), base - 70, hw * 0.76, 70);
  ctx.fillStyle = "#101820";
  ctx.beginPath();
  ctx.moveTo(at(0.06), base - 60);
  ctx.lineTo(at(0.5), base - 150);
  ctx.lineTo(at(0.94), base - 60);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    const wx = at(0.22 + i * 0.16);
    const glow = ctx.createRadialGradient(wx + 8, base - 40, 1, wx + 8, base - 36, 16);
    glow.addColorStop(0, "rgba(255, 214, 150, 0.95)");
    glow.addColorStop(1, "rgba(232, 140, 60, 0.15)");
    ctx.fillStyle = "#2a2118";
    ctx.fillRect(wx, base - 52, 18, 22);
    ctx.fillStyle = glow;
    ctx.fillRect(wx, base - 52, 18, 22);
  }
  drawSoot(at(0.42), base - 118, 0);
  drawSoot(at(0.5), base - 128, 1);
  drawSoot(at(0.58), base - 116, 2);
}

function drawGate(frame) {
  drawSky(frame.floor);
  const { stage, floor } = frame;
  const water = ctx.createLinearGradient(0, frame.floor * 0.4, 0, h);
  water.addColorStop(0, "#163044");
  water.addColorStop(1, "#071018");
  ctx.fillStyle = water;
  ctx.fillRect(0, frame.floor * 0.4, w, h);
  drawHouse(stage, floor);
  ctx.strokeStyle = "rgba(186, 214, 224, 0.2)";
  for (let i = 0; i < 8; i++) {
    const y = frame.floor * 0.48 + i * 18;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const wave = reduce ? 0 : Math.sin(x * 0.02 + clock * 1.2 + i) * 2;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  const cx = stage.left + stage.width / 2;
  ctx.fillStyle = "#4a3428";
  ctx.beginPath();
  ctx.moveTo(cx - 28, h);
  ctx.lineTo(cx - 70, frame.floor * 0.46);
  ctx.lineTo(cx + 70, frame.floor * 0.46);
  ctx.lineTo(cx + 28, h);
  ctx.fill();
  ctx.strokeStyle = "rgba(232, 208, 170, 0.35)";
  ctx.stroke();
}

function drawBoiler(frame) {
  const box = layoutBoiler(frame);
  const { stage } = frame;
  const wall = ctx.createLinearGradient(0, 0, 0, h);
  wall.addColorStop(0, "#14110e");
  wall.addColorStop(1, "#2c241c");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, h);
  const brickTop = playTop();
  for (let y = brickTop; y < h; y += 16) {
    const offset = ((y / 16) % 2) * 18;
    for (let x = -18 + offset; x < w; x += 36) {
      ctx.fillStyle = (x + y) % 72 < 36 ? "#3a2c24" : "#2a201a";
      ctx.fillRect(x + 1, y + 1, 34, 14);
    }
  }
  const heatWash = ctx.createRadialGradient(
    box.furnace.x + box.furnace.w / 2,
    box.furnace.y + 80,
    20,
    box.furnace.x + box.furnace.w / 2,
    box.furnace.y + 80,
    220,
  );
  heatWash.addColorStop(0, `rgba(255, 140, 50, ${0.08 + run.coalsLit * 0.08})`);
  heatWash.addColorStop(1, "rgba(255, 140, 50, 0)");
  ctx.fillStyle = heatWash;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#4a3a30";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(stage.left + 36, brickTop + 8);
  ctx.bezierCurveTo(stage.left + 90, brickTop + 70, stage.right - 30, brickTop + 40, stage.right - 24, brickTop + 120);
  ctx.stroke();
  drawSoot(stage.left + stage.width * 0.42, brickTop + 36, 0);
  drawSoot(stage.left + stage.width * 0.5, brickTop + 22, 1);
  ctx.fillStyle = "#3a2a20";
  ctx.beginPath();
  ctx.moveTo(box.coal.x - 36, box.coal.y + 28);
  ctx.lineTo(box.coal.x + 36, box.coal.y + 28);
  ctx.lineTo(box.coal.x + 24, box.coal.y - 36);
  ctx.lineTo(box.coal.x - 24, box.coal.y - 36);
  ctx.closePath();
  ctx.fill();
  const mouthX = box.furnace.x + box.furnace.w / 2;
  const mouthY = box.furnace.y + 78;
  ctx.fillStyle = "#1a120e";
  ctx.beginPath();
  ctx.roundRect(box.furnace.x, box.furnace.y, box.furnace.w, box.furnace.h, 16);
  ctx.fill();
  ctx.strokeStyle = "#6a5040";
  ctx.lineWidth = 6;
  ctx.stroke();
  const heat = 0.28 + run.coalsLit / COAL_GLOW;
  const mouth = ctx.createRadialGradient(mouthX, mouthY, 8, mouthX, mouthY, 74);
  mouth.addColorStop(0, `rgba(255, ${170 + run.coalsLit * 18}, 80, ${Math.min(1, heat)})`);
  mouth.addColorStop(0.55, `rgba(180, 60, 16, ${0.35 + run.coalsLit * 0.12})`);
  mouth.addColorStop(1, "rgba(40, 12, 6, 0.15)");
  ctx.fillStyle = mouth;
  ctx.beginPath();
  ctx.ellipse(mouthX, mouthY, 58, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < run.coalsLit; i++) {
    drawCoal(mouthX - 28 + i * 28, mouthY + 16, 10);
  }
  label("топка", mouthX, box.furnace.y + box.furnace.h + 18);
  ctx.fillStyle = "#243038";
  ctx.beginPath();
  ctx.roundRect(box.gutter.x, box.gutter.y, box.gutter.w, box.gutter.h, 8);
  ctx.fill();
  const water = ctx.createLinearGradient(box.gutter.x, box.gutter.y, box.gutter.x, box.gutter.y + box.gutter.h);
  water.addColorStop(0, "rgba(150, 196, 206, 0.35)");
  water.addColorStop(1, "rgba(16, 40, 48, 0.2)");
  ctx.fillStyle = water;
  ctx.fillRect(box.gutter.x + 4, box.gutter.y + 6, box.gutter.w - 8, box.gutter.h - 12);
  ctx.strokeStyle = "rgba(186, 220, 226, 0.45)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  const gy = box.gutter.y + box.gutter.h / 2;
  for (let x = box.gutter.x; x < box.gutter.x + box.gutter.w; x += 10) {
    const wave = reduce ? 0 : Math.sin(x * 0.08 + clock * 3) * 2;
    if (x === box.gutter.x) ctx.moveTo(x, gy + wave);
    else ctx.lineTo(x, gy + wave);
  }
  ctx.stroke();
  const coalAt = drag && drag.kind === "coal" && pointer ? pointer : box.coal;
  if (run.holding || run.coalReady) drawCoal(coalAt.x, coalAt.y, 22);
  if (run.coalReady && !run.holding) label("уголь", box.coal.x, box.coal.y + 44);
}

const COAL_GLOW = 3;

function drawGuestShape(guest, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (guest.id === "pale") {
    ctx.fillStyle = "#14161c";
    ctx.beginPath();
    ctx.ellipse(0, 8, 16, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    const mask = ctx.createRadialGradient(-4, -16, 2, 0, -12, 16);
    mask.addColorStop(0, "#fffdf8");
    mask.addColorStop(1, "#e4dfd6");
    ctx.fillStyle = mask;
    ctx.beginPath();
    ctx.ellipse(0, -14, 12, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1a120e";
    ctx.fillRect(-6, -12, 12, 2);
  } else if (guest.id === "radish") {
    const body = ctx.createRadialGradient(-6, -10, 2, 0, 0, 26);
    body.addColorStop(0, "#f4ead4");
    body.addColorStop(1, "#7a6548");
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, 4, 14, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6d8f5c";
    ctx.beginPath();
    ctx.ellipse(0, -24, 10, 6, -0.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const color = guest.id === "frog" ? "#8aa57a" : "#e2a15c";
    const light = guest.id === "frog" ? "#d5e6c6" : "#ffd7a8";
    const body = ctx.createRadialGradient(-6, -8, 2, 0, 0, 22);
    body.addColorStop(0, light);
    body.addColorStop(1, color);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, 4, guest.id === "child" ? 14 : 20, guest.id === "child" ? 16 : 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#24160f";
    ctx.beginPath();
    ctx.arc(-5, 0, 1.4, 0, Math.PI * 2);
    ctx.arc(5, 0, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHall(frame) {
  const box = layoutHall(frame);
  const wall = ctx.createLinearGradient(0, 0, 0, h);
  wall.addColorStop(0, "#1a1814");
  wall.addColorStop(1, "#3a2c22");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, h);
  const floorY = box.baths.heat.y - 36;
  const wood = ctx.createLinearGradient(0, floorY, 0, h);
  wood.addColorStop(0, "#4a3424");
  wood.addColorStop(1, "#24160e");
  ctx.fillStyle = wood;
  ctx.fillRect(0, floorY, w, h - floorY);
  ctx.strokeStyle = "rgba(20, 10, 6, 0.35)";
  ctx.lineWidth = 1;
  for (let y = floorY + 14; y < h; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  const colors = {
    heat: ["#ffb15a", "#8a4e2a"],
    herb: ["#b7d7a8", "#3d5340"],
    quiet: ["#d5e4ea", "#6e838c"],
  };
  for (const [id, rect] of Object.entries(box.baths)) {
    const [light, shade] = colors[id];
    ctx.fillStyle = "#2a2118";
    ctx.beginPath();
    ctx.roundRect(rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, 16);
    ctx.fill();
    const water = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
    water.addColorStop(0, light);
    water.addColorStop(1, shade);
    ctx.fillStyle = water;
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 14);
    ctx.fill();
    if (id !== "quiet" && !reduce) {
      ctx.strokeStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.arc(rect.x + rect.w / 2, rect.y + 20 + Math.sin(clock * 2 + rect.x) * 3, 10, 0.2, 2.4);
      ctx.stroke();
    }
    label(rect.label, rect.x + rect.w / 2, rect.y + rect.h + 16);
    const sitting = run.guests.filter((guest) => guest.seated === id);
    sitting.forEach((guest, index) => {
      drawGuestShape(guest, rect.x + 24 + index * 28, rect.y + 48, 0.7);
    });
  }
  const gold = box.gold;
  const pile = ctx.createRadialGradient(gold.x - 6, gold.y - 8, 2, gold.x, gold.y, gold.r);
  pile.addColorStop(0, "#fff1c2");
  pile.addColorStop(0.6, "#e6c36a");
  pile.addColorStop(1, "#8a6230");
  ctx.fillStyle = pile;
  ctx.beginPath();
  ctx.ellipse(gold.x, gold.y, gold.r, gold.r * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  label(gold.label, gold.x, gold.y + gold.r + 16);
  const pale = run.guests.find((guest) => guest.id === "pale");
  if (run.paleFollows) drawGuestShape(pale, gold.x - 36, gold.y + 8, 0.75);
  for (const spot of box.guests) {
    const guest = run.guests.find((item) => item.id === spot.id);
    if (guest.seated) continue;
    const at = drag && drag.kind === "guest" && drag.id === guest.id && pointer
      ? pointer
      : { x: spot.x + spot.w / 2, y: spot.y + 36 };
    if (selected === guest.id) {
      ctx.strokeStyle = "#e7c27a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(at.x, at.y, 30, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawGuestShape(guest, at.x, at.y, 1);
    label(guest.ask, at.x, at.y + 40);
  }
}

function drawTub(frame) {
  const tub = layoutTub(frame);
  const wall = ctx.createLinearGradient(0, 0, 0, h);
  wall.addColorStop(0, "#12161c");
  wall.addColorStop(1, "#243044");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#4a3428";
  ctx.beginPath();
  ctx.ellipse(tub.cx, tub.cy, tub.rx + 18, tub.ry + 16, 0, 0, Math.PI * 2);
  ctx.fill();
  const left = run.tub.filter((item) => item.kind === "junk" && !item.out).length;
  const murk = left / 3;
  const water = ctx.createRadialGradient(tub.cx - 20, tub.cy - 30, 10, tub.cx, tub.cy, tub.rx);
  water.addColorStop(0, `rgba(${210 - murk * 120}, ${200 - murk * 80}, ${170 - murk * 40}, 0.95)`);
  water.addColorStop(1, `rgba(${40 + murk * 50}, ${70 + murk * 20}, ${80}, 0.95)`);
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.ellipse(tub.cx, tub.cy, tub.rx, tub.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  const breath = reduce ? 1 : 1 + Math.sin(clock * 1.4) * 0.03;
  ctx.save();
  ctx.translate(tub.cx, tub.cy);
  ctx.scale(breath, breath);
  const body = ctx.createRadialGradient(-30, -20, 8, 0, 10, tub.rx * 0.7);
  body.addColorStop(0, `rgba(${160 - murk * 40}, ${150 - murk * 30}, 120, 0.55)`);
  body.addColorStop(1, "rgba(40, 36, 28, 0)");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 10, tub.rx * 0.55, tub.ry * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(20, 16, 12, 0.8)";
  ctx.beginPath();
  ctx.arc(-18, -6, 2, 0, Math.PI * 2);
  ctx.arc(10, -4, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  for (const item of run.tub) {
    if (item.out) continue;
    const at = drag && drag.kind === "junk" && drag.id === item.id && pointer
      ? pointer
      : objectPoint(tub, item.id);
    ctx.save();
    ctx.globalAlpha = item.buried ? 0.28 : 1;
    ctx.translate(at.x, at.y);
    if (item.id === "wheel") {
      ctx.strokeStyle = "#c8b8a4";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, 0);
      ctx.moveTo(0, -14);
      ctx.lineTo(0, 14);
      ctx.stroke();
    } else if (item.id === "boot") {
      ctx.fillStyle = "#6b3a28";
      ctx.beginPath();
      ctx.roundRect(-12, -6, 26, 14, 4);
      ctx.roundRect(-14, 4, 12, 12, 3);
      ctx.fill();
    } else if (item.slip) {
      ctx.fillStyle = "#f4ead4";
      ctx.beginPath();
      ctx.roundRect(-12, -16, 24, 32, 2);
      ctx.fill();
      ctx.strokeStyle = "#7a5a3a";
      ctx.beginPath();
      ctx.moveTo(-6, -6);
      ctx.lineTo(6, -6);
      ctx.moveTo(-6, 0);
      ctx.lineTo(4, 0);
      ctx.stroke();
    } else {
      const lump = ctx.createRadialGradient(-4, -4, 1, 0, 0, 16);
      lump.addColorStop(0, "#c2b090");
      lump.addColorStop(1, "#6a5a40");
      ctx.fillStyle = lump;
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 12, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  label("край чана", tub.cx, tub.cy + tub.ry + 28);
}

function drawKitchen(frame) {
  const wall = ctx.createLinearGradient(0, 0, 0, h);
  wall.addColorStop(0, "#1c1612");
  wall.addColorStop(1, "#3a2a22");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, h);
  const { stage } = frame;
  const counterY = playTop() + 150;
  ctx.fillStyle = "#4a3428";
  ctx.fillRect(stage.left + 16, counterY, stage.width - 32, 18);
  ctx.fillStyle = "#2a1c14";
  ctx.fillRect(stage.left + 28, counterY + 18, stage.width - 56, 70);
  ctx.strokeStyle = "#5a4034";
  ctx.lineWidth = 8;
  for (let i = 0; i < 4; i++) {
    const x = stage.left + 48 + i * 28;
    ctx.beginPath();
    ctx.moveTo(x, playTop() + 8);
    ctx.quadraticCurveTo(x + 16, playTop() + 80, x - 6, counterY);
    ctx.stroke();
  }
  const potX = stage.left + stage.width * 0.32;
  const potY = counterY - 8;
  const potGlow = ctx.createRadialGradient(potX, potY, 4, potX, potY, 48);
  potGlow.addColorStop(0, "rgba(255, 170, 80, 0.35)");
  potGlow.addColorStop(1, "rgba(255, 170, 80, 0)");
  ctx.fillStyle = potGlow;
  ctx.beginPath();
  ctx.arc(potX, potY, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3a3028";
  ctx.beginPath();
  ctx.ellipse(potX, potY + 10, 36, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#6a5040";
  ctx.beginPath();
  ctx.ellipse(potX, potY - 2, 34, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!reduce) {
    ctx.strokeStyle = "rgba(230, 230, 230, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(potX - 8, potY - 28 - Math.sin(clock * 2) * 6, 8, 0.5, 2.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(potX + 10, potY - 42 - Math.sin(clock * 2 + 1) * 5, 6, 0.4, 2.5);
    ctx.stroke();
  }
  const plate = dumplingPlate(frame);
  if (!run.dumpling) {
    ctx.fillStyle = "#d8c4a4";
    ctx.beginPath();
    ctx.ellipse(plate.x, plate.y + 16, 40, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    const bun = ctx.createRadialGradient(plate.x - 8, plate.y - 8, 2, plate.x, plate.y, 28);
    bun.addColorStop(0, "#fff6e4");
    bun.addColorStop(1, "#e0b07a");
    ctx.fillStyle = bun;
    ctx.beginPath();
    ctx.arc(plate.x, plate.y, 22, 0, Math.PI * 2);
    ctx.arc(plate.x - 16, plate.y + 6, 14, 0, Math.PI * 2);
    ctx.arc(plate.x + 14, plate.y + 8, 13, 0, Math.PI * 2);
    ctx.fill();
    label("пампушка", plate.x, plate.y + 48);
  } else label("уже взята", plate.x, plate.y);
}

function drawDock(frame) {
  const ready = run.slip && run.token && (!run.paleFollows || run.dumpling);
  drawSky(frame.floor);
  if (ready || run.ending === "home") {
    const dawn = ctx.createLinearGradient(0, 0, 0, frame.floor * 0.5);
    dawn.addColorStop(0, "rgba(232, 196, 150, 0.35)");
    dawn.addColorStop(1, "rgba(232, 196, 150, 0)");
    ctx.fillStyle = dawn;
    ctx.fillRect(0, 0, w, frame.floor);
  }
  const sea = ctx.createLinearGradient(0, frame.floor * 0.42, 0, h);
  sea.addColorStop(0, "#1a3a4a");
  sea.addColorStop(1, "#071018");
  ctx.fillStyle = sea;
  ctx.fillRect(0, frame.floor * 0.42, w, h);
  const pierY = frame.floor * 0.42;
  ctx.fillStyle = "#3a2a22";
  for (let i = 0; i < 6; i++) {
    const x = frame.stage.left + 24 + i * ((frame.stage.width - 48) / 5);
    ctx.fillRect(x, pierY - 8, 10, 54);
  }
  ctx.fillStyle = "#5a4032";
  ctx.fillRect(frame.stage.left + 16, pierY + 8, frame.stage.width - 32, 16);
  const boat = boatRect(frame);
  const shift = run.depart ? Math.min(90, (clock - run.depart) * 36) : 0;
  ctx.save();
  ctx.translate(shift, 0);
  ctx.fillStyle = "#3a2a22";
  ctx.beginPath();
  ctx.moveTo(boat.x, boat.y + 30);
  ctx.quadraticCurveTo(boat.x + boat.w / 2, boat.y + boat.h + 20, boat.x + boat.w, boat.y + 30);
  ctx.lineTo(boat.x + boat.w - 16, boat.y + 20);
  ctx.lineTo(boat.x + 16, boat.y + 20);
  ctx.closePath();
  ctx.fill();
  if (run.ending === "home") {
    ctx.fillStyle = "#f4ead4";
    ctx.fillRect(boat.x + boat.w / 2 - 16, boat.y - 10, 32, 22);
    label("имя", boat.x + boat.w / 2, boat.y + 8);
  }
  ctx.restore();
  label(run.ending === "home" ? "отходит" : "в лодку", boat.x + boat.w / 2, boat.y + boat.h + 8);
  if (run.paleFollows && !run.dumpling && run.ending !== "home") {
    const pale = run.guests.find((guest) => guest.id === "pale");
    const pierY = frame.floor * 0.42;
    drawGuestShape(pale, frame.stage.left + frame.stage.width * 0.18, pierY - 16, 1);
  }
}

function draw() {
  const frame = view();
  ctx.clearRect(0, 0, w, h);
  if (mode === "intro" || run.place === "gate") drawGate(frame);
  else if (run.place === "boiler") drawBoiler(frame);
  else if (run.place === "hall") drawHall(frame);
  else if (run.place === "tub") drawTub(frame);
  else if (run.place === "kitchen") drawKitchen(frame);
  else drawDock(frame);
}

function frameTick(now) {
  let dt = (now - last) / 1000;
  last = now;
  if (!Number.isFinite(dt) || dt <= 0) dt = 0;
  if (dt > 0.1) dt = 0.1;
  clock += dt;
  if (mode === "play") {
    tick(run, dt);
    if (run.bannerLeft === 0 && bannerEl.hidden === false) sync();
  }
  draw();
  requestAnimationFrame(frameTick);
}

function point(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

canvas.addEventListener("pointerdown", (event) => {
  if (event.cancelable) event.preventDefault();
  const at = point(event);
  pointerDown(at.x, at.y);
  pointer = at;
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener("pointermove", (event) => {
  if (!drag) return;
  pointer = point(event);
});
canvas.addEventListener("pointerup", (event) => {
  const at = point(event);
  pointerUp(at.x, at.y);
});
canvas.addEventListener("pointercancel", () => {
  if (drag && drag.kind === "coal" && run.holding) dropCoal(run, "floor");
  drag = null;
  sync();
});

actEl.addEventListener("click", () => {
  if (mode === "play") return;
  begin();
});
logBtn.addEventListener("click", () => {
  logEl.hidden = !logEl.hidden;
  logBtn.setAttribute("aria-expanded", logEl.hidden ? "false" : "true");
  if (!logEl.hidden) paintLog();
});
soundBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  paintSound();
  try { localStorage.setItem("night-bath-sound", soundOn ? "1" : "0"); } catch { /* private */ }
  if (soundOn) unlockAudio();
});

addEventListener("resize", resize);
resize();
requestAnimationFrame(frameTick);

if (new URLSearchParams(location.search).has("debug")) {
  Object.defineProperty(window, "__night", {
    value: {
      get run() { return run; },
      get mode() { return mode; },
      begin,
      travel,
      targets() {
        const frame = view();
        if (run.place === "boiler") {
          const box = layoutBoiler(frame);
          return {
            coal: { x: box.coal.x, y: box.coal.y },
            furnace: { x: box.furnace.x + box.furnace.w / 2, y: box.furnace.y + 70 },
            gutter: { x: box.gutter.x + 40, y: box.gutter.y + 14 },
          };
        }
        if (run.place === "hall") {
          const box = layoutHall(frame);
          const baths = {};
          for (const [id, rect] of Object.entries(box.baths)) {
            baths[id] = { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
          }
          const guests = {};
          for (const spot of box.guests) guests[spot.id] = { x: spot.x + spot.w / 2, y: spot.y + 36 };
          return { baths, gold: { x: box.gold.x, y: box.gold.y }, guests };
        }
        if (run.place === "tub") {
          const tub = layoutTub(frame);
          const items = {};
          for (const item of run.tub || []) items[item.id] = objectPoint(tub, item.id);
          return { items, water: { x: tub.cx, y: tub.cy - tub.ry * 0.55 }, rim: { x: tub.cx, y: tub.cy + tub.ry + 36 } };
        }
        if (run.place === "kitchen") {
          const plate = dumplingPlate(frame);
          return { plate: { x: plate.x, y: plate.y } };
        }
        const boat = boatRect(frame);
        return { boat: { x: boat.x + boat.w / 2, y: boat.y + 40 } };
      },
      seat(id, bath) {
        const result = seat(run, id, bath);
        if (run.ending) finish();
        sync();
        return result;
      },
      coals() {
        grabCoal(run);
        const result = dropCoal(run, "furnace");
        sync();
        return result;
      },
    },
  });
}

// Rules for the night bath. A pale guest is only safe outside the lantern.

export const TICKETS = 4;
export const COMBO_MAX = 8;
export const COMBO_WINDOW = 2.2;
export const INVULN = 0.8;
export const WARM_POINTS = 10;
export const PALE_POINTS = 25;
export const SIM_CAP = 0.25;

const SUBSTEP = 1 / 60;

const WARMS = [
  { color: "#e2a15c", light: "#ffd7a8", shade: "#8a4e2a", shape: "round" },
  { color: "#8aa57a", light: "#d5e6c6", shade: "#3d5340", shape: "round" },
  { color: "#d08a7e", light: "#f3d2cb", shade: "#7a403c", shape: "small" },
  { color: "#d7c4a4", light: "#f4ead4", shade: "#7a6548", shape: "tall" },
];

const PALE = {
  color: "#1c1e24",
  light: "#3a3e48",
  shade: "#0c0d11",
  shape: "mask",
  mask: "#f4f1ea",
  warn: "мимо",
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gateY(h) {
  return Math.round(Math.min(h * 0.4, Math.max(128, h * 0.28)));
}

// The bathhouse stays a phone-width stage. Wider windows get sea around it.
export function stageOf(w) {
  const width = Math.min(w, 440);
  const left = (w - width) / 2;
  return { left, right: left + width, width };
}

export function welcomeRadius(w) {
  return Math.max(52, Math.min(96, stageOf(w).width * 0.16));
}

function trackBounds(w) {
  const stage = stageOf(w);
  const inset = Math.min(28, stage.width * 0.12);
  return { min: stage.left + inset, max: stage.right - inset };
}

export function approachSpeed(h, elapsed) {
  const t = Math.min(1, Math.max(0, elapsed) / 80);
  return h * (0.08 + 0.12 * t);
}

export function spawnGap(elapsed) {
  const t = Math.min(1, Math.max(0, elapsed) / 80);
  return 1.7 - t * 0.95;
}

export function paleChance(run) {
  if (run.elapsed < 14 && run.welcomed < 4) return 0;
  const t = Math.min(1, run.elapsed / 80);
  return 0.12 + 0.22 * t;
}

export function createRun(w, h) {
  return {
    w,
    h,
    lanternX: w / 2,
    tickets: TICKETS,
    score: 0,
    combo: 1,
    comboLeft: 0,
    elapsed: 0,
    invuln: 0,
    over: false,
    spirits: [],
    spawnIn: 0.4,
    nextId: 1,
    welcomed: 0,
    refused: 0,
    missed: 0,
    seenPale: false,
    taught: false,
    banner: "",
    bannerLeft: 0,
  };
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function spawn(run, random) {
  let pale = random() < paleChance(run);
  if (pale && run.spirits.some((spirit) => spirit.kind === "pale")) pale = false;

  const stage = stageOf(run.w);
  const span = Math.max(1, stage.width - 72);
  let x = stage.width < 80 ? stage.left + stage.width / 2 : stage.left + 36 + random() * span;
  for (let i = 0; i < 5 && run.spirits.some((spirit) => Math.abs(spirit.x - x) < 64); i++) {
    x = stage.width < 80 ? stage.left + stage.width / 2 : stage.left + 36 + random() * span;
  }

  const look = pale
    ? PALE
    : WARMS[Math.floor(random() * WARMS.length) % WARMS.length];
  const phase = random() * Math.PI * 2;
  const depth = random();
  const r = look.shape === "small" ? 16 : look.shape === "round" ? 20 : 24;

  run.spirits.push({
    id: run.nextId++,
    kind: pale ? "pale" : "warm",
    x,
    y: run.h * (0.9 + depth * 0.04),
    r,
    phase,
    color: look.color,
    light: look.light,
    shade: look.shade,
    shape: look.shape,
    mask: look.mask || "",
    warn: look.warn || "",
  });

  if (pale && !run.seenPale) {
    run.seenPale = true;
    run.banner = "Бледный гость — мимо света";
    run.bannerLeft = 3.6;
  }
}

function failSpirit(run, spirit, events) {
  const lesson = spirit.kind === "warm" && !run.taught;
  run.taught = true;
  run.combo = 1;
  run.comboLeft = 0;
  run.missed += 1;

  if (lesson) {
    run.invuln = INVULN;
    run.banner = "Держи гостя в свете порога";
    run.bannerLeft = 2.8;
  } else if (run.invuln <= 0) {
    run.tickets -= 1;
    run.invuln = INVULN;
    if (run.tickets <= 0) {
      run.tickets = 0;
      run.over = true;
    }
  }

  events.push({
    type: "miss",
    kind: spirit.kind,
    x: spirit.x,
    y: gateY(run.h),
    points: 0,
    lesson,
  });
}

function resolve(run, spirit, events) {
  const near = Math.abs(spirit.x - run.lanternX) <= welcomeRadius(run.w);
  const ok = spirit.kind === "pale" ? !near : near;
  if (!ok) {
    failSpirit(run, spirit, events);
    return;
  }

  const base = spirit.kind === "pale" ? PALE_POINTS : WARM_POINTS;
  const points = base * run.combo;
  run.score += points;
  run.combo = Math.min(COMBO_MAX, run.combo + 1);
  run.comboLeft = COMBO_WINDOW;
  if (spirit.kind === "pale") run.refused += 1;
  else run.welcomed += 1;

  events.push({
    type: spirit.kind === "pale" ? "refuse" : "welcome",
    kind: spirit.kind,
    x: spirit.x,
    y: gateY(run.h),
    points,
    lesson: false,
  });
}

function stepOnce(run, input, dt, random) {
  const events = [];
  if (run.over) return events;

  run.elapsed += dt;
  if (run.comboLeft > 0) {
    run.comboLeft -= dt;
    if (run.comboLeft <= 0) {
      run.comboLeft = 0;
      run.combo = 1;
    }
  }
  if (run.invuln > 0) run.invuln = Math.max(0, run.invuln - dt);
  if (run.bannerLeft > 0) run.bannerLeft = Math.max(0, run.bannerLeft - dt);

  const track = trackBounds(run.w);
  if (input && Number.isFinite(input.lanternX)) {
    const target = clamp(input.lanternX, track.min, track.max);
    const k = 1 - Math.exp(-9 * dt);
    run.lanternX += (target - run.lanternX) * k;
  }
  run.lanternX = clamp(run.lanternX, track.min, track.max);

  const gy = gateY(run.h);
  const speed = approachSpeed(run.h, run.elapsed);
  const next = [];
  for (const spirit of run.spirits) {
    if (run.over) {
      next.push(spirit);
      continue;
    }
    spirit.y -= speed * dt;
    spirit.x += Math.sin(run.elapsed * 1.05 + spirit.phase) * 14 * dt;
    const stage = stageOf(run.w);
    spirit.x = clamp(spirit.x, stage.left + 24, Math.max(stage.left + 24, stage.right - 24));
    if (spirit.y <= gy) resolve(run, spirit, events);
    else next.push(spirit);
  }
  run.spirits = next;

  if (!run.over) {
    run.spawnIn -= dt;
    if (run.spawnIn <= 0 && run.spirits.length < 7) {
      spawn(run, random);
      run.spawnIn = spawnGap(run.elapsed);
    }
  }
  return events;
}

export function step(run, input, dt, random = Math.random) {
  const events = [];
  if (!Number.isFinite(dt) || dt <= 0 || run.over) return events;
  let left = Math.min(dt, SIM_CAP);
  while (left > 1e-8) {
    const slice = Math.min(SUBSTEP, left);
    events.push(...stepOnce(run, input, slice, random));
    left -= slice;
    if (run.over) break;
  }
  return events;
}

export function resizeRun(run, w, h) {
  if (!(w > 0) || !(h > 0) || !(run.w > 0) || !(run.h > 0)) return;
  const prev = stageOf(run.w);
  const next = stageOf(w);
  const sy = h / run.h;
  const mapX = (x) => next.left + ((x - prev.left) / prev.width) * next.width;
  run.lanternX = mapX(run.lanternX);
  for (const spirit of run.spirits) {
    spirit.x = mapX(spirit.x);
    spirit.y *= sy;
  }
  run.w = w;
  run.h = h;
  const track = trackBounds(w);
  run.lanternX = clamp(run.lanternX, track.min, track.max);
}

export function makeSpirit(run, fields) {
  return {
    id: run.nextId++,
    kind: "warm",
    x: run.lanternX,
    y: gateY(run.h) + 1,
    r: 20,
    phase: Math.PI,
    color: "#e2a15c",
    light: "#ffd7a8",
    shade: "#8a4e2a",
    shape: "round",
    mask: "",
    warn: "",
    ...fields,
  };
}

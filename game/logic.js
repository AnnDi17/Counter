// Night-bath quest. The name washed off the ticket; the bathhouse gives it back
// only if the night's work is finished before the lanterns die.

export const LANTERNS = 3;
export const COALS_NEEDED = 3;

export const GUESTS = [
  { id: "frog", name: "Лягушка", need: "heat", ask: "жар" },
  { id: "radish", name: "Редька", need: "herb", ask: "травы" },
  { id: "child", name: "Малыш", need: "quiet", ask: "пустая" },
  { id: "pale", name: "Бледный", need: "quiet", ask: "золото" },
];

export const BATHS = ["heat", "herb", "quiet", "gold"];

const PLACE_NAMES = {
  gate: "Мост",
  boiler: "Котёл",
  hall: "Зал",
  tub: "Чан",
  kitchen: "Кухня",
  dock: "Причал",
};

export function placeName(id) {
  return PLACE_NAMES[id] || id;
}

export function stageOf(w) {
  const width = Math.min(w, 440);
  const left = (w - width) / 2;
  return { left, right: left + width, width };
}

function makeTub(bell) {
  return [
    { id: "wheel", kind: "junk", name: "колесо", hook: null, buried: false, out: false },
    { id: "boot", kind: "junk", name: "сапог", hook: "wheel", buried: false, out: false },
    { id: "slip", kind: "junk", name: "табличка", hook: "boot", buried: !bell, out: false, slip: true },
    { id: "lump", kind: "flesh", name: "бок", hook: null, buried: false, out: false },
    { id: "ridge", kind: "flesh", name: "плечо", hook: null, buried: false, out: false },
  ];
}

export function createRun() {
  return {
    place: "gate",
    entered: false,
    lanterns: LANTERNS,
    coalsLit: 0,
    coalReady: true,
    holding: false,
    guests: GUESTS.map((guest) => ({ ...guest, seated: null })),
    token: false,
    slip: false,
    dumpling: false,
    paleFollows: false,
    bell: false,
    taughtFlesh: false,
    hallTold: false,
    tub: null,
    ending: null,
    score: 0,
    banner: "",
    bannerLeft: 0,
  };
}

function say(run, text, seconds = 3.2) {
  run.banner = text;
  run.bannerLeft = seconds;
}

function hurt(run, text) {
  run.lanterns -= 1;
  if (run.lanterns <= 0) {
    run.lanterns = 0;
    run.ending = "shut";
    say(run, "Фонари погасли.", 4);
    return;
  }
  say(run, text);
}

export function allSeated(run) {
  return run.guests.every((guest) => guest.seated);
}

export function journal(run) {
  const steps = [
    { id: "enter", text: "Войти в баню", done: run.entered },
    { id: "boiler", text: "Три угля в топку", done: run.token },
    { id: "hall", text: "Развести гостей. Бледному — пустую воду", done: allSeated(run) },
    { id: "tub", text: "Достать имя из ила", done: run.slip },
  ];
  if (run.paleFollows || run.dumpling) {
    steps.push({ id: "kitchen", text: "Пампушка для бледного", done: run.dumpling });
  }
  steps.push({ id: "dock", text: "Сесть в лодку до рассвета", done: run.ending === "home" });
  return { steps, current: steps.find((step) => !step.done) || null };
}

export function questLine(run) {
  if (run.ending === "home") return "Имя на месте. Лодка отходит.";
  if (run.ending === "shut") return "Фонари погасли.";
  const current = journal(run).current;
  if (!current) return "Лодка ждёт.";
  if (current.id === "boiler") return `Три угля в топку · ${run.coalsLit} из ${COALS_NEEDED}`;
  return current.text;
}

export function exits(run) {
  if (run.ending) return [];
  if (!run.entered) return run.place === "gate" ? ["boiler"] : [];
  const open = [];
  const add = (id) => {
    if (id !== run.place) open.push(id);
  };
  add("boiler");
  if (run.token) add("hall");
  if (allSeated(run)) add("tub");
  if (run.paleFollows && !run.dumpling) add("kitchen");
  if (run.slip) add("dock");
  return open;
}

export function go(run, place) {
  if (run.ending || !exits(run).includes(place)) return { ok: false, reason: "closed" };
  run.place = place;
  if (place === "boiler") run.entered = true;
  if (place === "hall" && !run.hallTold) {
    run.hallTold = true;
    say(run, "Бледный просит золото. Веди его в пустую воду.");
  }
  if (place === "tub") {
    if (!run.tub) run.tub = makeTub(run.bell);
    if (run.tub.some((item) => item.buried && !item.out)) {
      say(run, "Коснись воды, чтобы смыть ил.");
    }
  }
  if (place === "dock" && run.paleFollows && !run.dumpling) {
    say(run, "Он на мостках. Пампушка на кухне.");
  }
  if (place === "kitchen") say(run, "Одна пампушка. Золото ему не еда.");
  return { ok: true };
}

export function grabCoal(run) {
  if (run.place !== "boiler" || run.ending || !run.coalReady || run.holding || run.token) {
    return { ok: false };
  }
  run.holding = true;
  run.coalReady = false;
  return { ok: true };
}

export function dropCoal(run, zone) {
  if (run.place !== "boiler" || !run.holding || run.ending) return { ok: false };
  run.holding = false;
  if (zone === "furnace") {
    run.coalsLit += 1;
    run.score += 10;
    if (run.coalsLit >= COALS_NEEDED) {
      run.token = true;
      run.coalReady = false;
      say(run, "Топка живая. В зале ждут гости.");
    } else {
      run.coalReady = true;
      say(run, `Уголь лёг. Ещё ${COALS_NEEDED - run.coalsLit}.`);
    }
    return { ok: true, zone };
  }
  run.coalReady = true;
  if (zone === "gutter") say(run, "Уголь зашипел и погас.");
  return { ok: true, zone: zone === "gutter" ? "gutter" : "floor" };
}

export function seat(run, guestId, bath) {
  if (run.place !== "hall" || run.ending) return { ok: false, reason: "place" };
  if (!BATHS.includes(bath)) return { ok: false, reason: "bath" };
  const guest = run.guests.find((item) => item.id === guestId);
  if (!guest) return { ok: false, reason: "guest" };
  if (guest.seated) return { ok: false, reason: "seated" };

  const pale = guest.id === "pale";
  if (pale && bath === "gold") {
    guest.seated = "gold";
    run.paleFollows = true;
    run.score += 5;
    say(run, "Он берёт золото и идёт за тобой.");
    return { ok: true, result: "follow" };
  }
  if (bath === guest.need) {
    guest.seated = bath;
    run.score += 15;
    if (pale) {
      run.bell = true;
      run.paleFollows = false;
      say(run, "Пустая вода. Он кланяется и тает.");
    } else {
      say(run, `${guest.name} садится.`);
    }
    if (allSeated(run)) say(run, "Речной в большой чане. В иле твоё имя.", 4);
    return { ok: true, result: "seated" };
  }
  hurt(run, pale ? "Ему это не нужно." : `${guest.name} вылезает. Не тот чан.`);
  return { ok: true, result: run.ending === "shut" ? "shut" : "wrong" };
}

export function wash(run) {
  if (run.place !== "tub" || !run.tub || run.ending) return { ok: false };
  let found = false;
  for (const item of run.tub) {
    if (item.buried && !item.out) {
      item.buried = false;
      found = true;
    }
  }
  say(run, found ? "Ил разошёлся." : "Вода и так открыта.");
  return { ok: true, found };
}

export function pull(run, id, out) {
  if (run.place !== "tub" || !run.tub || run.ending) return { ok: false, reason: "place" };
  const item = run.tub.find((entry) => entry.id === id);
  if (!item || item.out) return { ok: false, reason: "gone" };
  if (!out) {
    say(run, "Дотяни за край чана.");
    return { ok: false, reason: "inside" };
  }
  if (item.buried) {
    say(run, "Сначала смой ил.");
    return { ok: false, reason: "buried" };
  }
  if (item.hook && run.tub.some((entry) => entry.id === item.hook && !entry.out)) {
    say(run, "Сначала сними то, что сверху.");
    return { ok: false, reason: "hook" };
  }
  if (item.kind === "flesh") {
    if (!run.taughtFlesh) {
      run.taughtFlesh = true;
      say(run, "Это он сам. Тяни чужое.");
      return { ok: false, reason: "lesson" };
    }
    hurt(run, "Ему больно.");
    return { ok: false, reason: run.ending === "shut" ? "shut" : "flesh" };
  }
  item.out = true;
  run.score += item.slip ? 40 : 20;
  if (item.slip) {
    run.slip = true;
    say(run, "Имя. Чернила ещё живые.", 4);
  } else {
    say(run, `${item.name[0].toUpperCase()}${item.name.slice(1)} вышло.`);
  }
  return { ok: true, result: item.slip ? "slip" : "junk" };
}

export function takeDumpling(run) {
  if (run.place !== "kitchen" || run.ending || run.dumpling || !run.paleFollows) return { ok: false };
  run.dumpling = true;
  run.score += 25;
  say(run, "Тёплая. Ему хватит одной.");
  return { ok: true };
}

export function board(run) {
  if (run.place !== "dock" || run.ending) return { ok: false, reason: "place" };
  if (!run.slip) {
    say(run, "Нет таблички с именем.");
    return { ok: false, reason: "slip" };
  }
  if (!run.token) {
    say(run, "Топка ещё тёмная.");
    return { ok: false, reason: "token" };
  }
  if (run.paleFollows && !run.dumpling) {
    say(run, "Он стоит на мостках. Ему нужна пампушка, не золото.");
    return { ok: false, reason: "pale" };
  }
  run.ending = "home";
  run.score += 50;
  say(run, "Имя на месте. Лодка отходит.", 6);
  return { ok: true, result: "home" };
}

export function tick(run, dt) {
  if (!Number.isFinite(dt) || dt <= 0) return;
  const step = Math.min(dt, 0.25);
  if (run.bannerLeft > 0) run.bannerLeft = Math.max(0, run.bannerLeft - step);
}

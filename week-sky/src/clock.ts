const TIME_ZONE = 'Europe/Moscow';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export interface MoscowParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: string;
}

export function moscowParts(date: Date): MoscowParts {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    weekday: 'long',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const map: Record<string, string> = {};
  for (const part of fmt.formatToParts(date)) {
    if (part.type !== 'literal') map[part.type] = part.value;
  }
  let year = Number(map.year);
  let month = Number(map.month);
  let day = Number(map.day);
  let hour = Number(map.hour);
  if (hour === 24) {
    hour = 0;
    const next = new Date(Date.UTC(year, month - 1, day + 1));
    year = next.getUTCFullYear();
    month = next.getUTCMonth() + 1;
    day = next.getUTCDate();
  }
  const weekday = map.weekday;
  if (!WEEKDAYS.includes(weekday)) {
    throw new Error(`неизвестный день недели: ${weekday}`);
  }
  return {
    year,
    month,
    day,
    hour,
    minute: Number(map.minute),
    second: Number(map.second),
    weekday,
  };
}

function offsetMs(instant: Date): number {
  const parts = moscowParts(instant);
  const wallAsUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return wallAsUtc - instant.getTime();
}

export function moscowWallToUtc(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
): Date {
  const wallAsUtc = Date.UTC(year, month - 1, day, hour, minute, second);
  let utc = wallAsUtc;
  for (let i = 0; i < 4; i += 1) {
    const next = wallAsUtc - offsetMs(new Date(utc));
    if (next === utc) return new Date(next);
    utc = next;
  }
  return new Date(utc);
}

function shiftCalendar(year: number, month: number, day: number, days: number): { year: number; month: number; day: number } {
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

export function weekContaining(instant: Date): { start: Date; end: Date } {
  const parts = moscowParts(instant);
  const weekdayIndex = WEEKDAYS.indexOf(parts.weekday);
  const daysFromMonday = (weekdayIndex + 6) % 7;
  const monday = shiftCalendar(parts.year, parts.month, parts.day, -daysFromMonday);
  const nextMonday = shiftCalendar(monday.year, monday.month, monday.day, 7);
  return {
    start: moscowWallToUtc(monday.year, monday.month, monday.day, 0, 0, 0),
    end: moscowWallToUtc(nextMonday.year, nextMonday.month, nextMonday.day, 0, 0, 0),
  };
}

export function addWeeks(mondayStart: Date, weeks: number): Date {
  const parts = moscowParts(mondayStart);
  const shifted = shiftCalendar(parts.year, parts.month, parts.day, weeks * 7);
  return moscowWallToUtc(shifted.year, shifted.month, shifted.day, 0, 0, 0);
}

export function mondayKey(mondayStart: Date): string {
  const parts = moscowParts(mondayStart);
  const month = String(parts.month).padStart(2, '0');
  const day = String(parts.day).padStart(2, '0');
  return `${parts.year}-${month}-${day}`;
}

export function mondayFromKey(key: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = moscowWallToUtc(year, month, day, 0, 0, 0);
  const parts = moscowParts(date);
  if (parts.year !== year || parts.month !== month || parts.day !== day) return null;
  if (parts.weekday !== 'Monday') return null;
  return date;
}

export function addMoscowDays(origin: Date, days: number): Date {
  const parts = moscowParts(origin);
  const shifted = shiftCalendar(parts.year, parts.month, parts.day, days);
  return moscowWallToUtc(shifted.year, shifted.month, shifted.day, parts.hour, parts.minute, parts.second);
}

export function formatMoscowClock(date: Date): string {
  const parts = moscowParts(date);
  return `${String(parts.hour).padStart(2, '0')}:${String(parts.minute).padStart(2, '0')}`;
}

const moscowFormat = new Intl.DateTimeFormat('ru-RU', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function formatMoscow(date: Date): string {
  return moscowFormat.format(date);
}

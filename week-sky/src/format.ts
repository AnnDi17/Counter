export function formatDegMin(degrees: number): string {
  const negative = degrees < 0;
  const abs = Math.abs(degrees);
  let deg = Math.floor(abs + 1e-9);
  let minutes = Math.floor((abs - deg) * 60 + 1e-9);
  if (minutes >= 60) {
    deg += 1;
    minutes -= 60;
  }
  return `${negative ? '-' : ''}${deg}°${String(minutes).padStart(2, '0')}′`;
}

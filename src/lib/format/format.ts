const dateFormat = new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC' });

/** "2026-12-16T10:12:00Z" → "16/12/2026". */
export const formatDate = (isoDate: string) => dateFormat.format(new Date(isoDate));

const twoDigits = (value: number) => String(value).padStart(2, '0');

/** 1830000 → "30:30", 3723000 → "1:02:03". */
export function formatDuration(ms: number) {
  const totalSeconds = Math.round(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0
    ? `${String(hours)}:${twoDigits(minutes)}:${twoDigits(seconds)}`
    : `${twoDigits(minutes)}:${twoDigits(seconds)}`;
}

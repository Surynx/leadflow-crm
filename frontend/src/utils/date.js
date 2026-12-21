export const IST_TIMEZONE = 'Asia/Kolkata';

const istKeyFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: IST_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const istDateFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST_TIMEZONE,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const istDateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST_TIMEZONE,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
});

export const getTodayISTKey = () => istKeyFormatter.format(new Date());

export const toISTDateKey = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : istKeyFormatter.format(date);
};

export const isValidCalendarDate = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

export const formatISTDate = (value) => {
  if (!value) return '—';
  return istDateFormatter.format(new Date(value));
};

export const formatISTDateTime = (value) => {
  if (!value) return '—';
  return `${istDateTimeFormatter.format(new Date(value))} IST`;
};

export const getOverdueDaysIST = (value) => {
  const key = toISTDateKey(value);
  if (!key) return 0;
  const todayKey = getTodayISTKey();
  const diffMs = Date.parse(`${todayKey}T00:00:00Z`) - Date.parse(`${key}T00:00:00Z`);
  return Math.max(0, Math.round(diffMs / 86_400_000));
};

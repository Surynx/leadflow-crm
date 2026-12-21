export const IST_TIMEZONE = 'Asia/Kolkata';

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

const istDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: IST_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export const parseValidDate = (value) => {
  const dateOnlyMatch = DATE_ONLY_REGEX.exec(value);
  if (dateOnlyMatch) {
    const [, yearStr, monthStr, dayStr] = dateOnlyMatch;
    const year = Number(yearStr);
    const month = Number(monthStr);
    const day = Number(dayStr);
    const date = new Date(Date.UTC(year, month - 1, day));

    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      return null;
    }

    return date;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export const toDateKey = (date) => istDateFormatter.format(date);

export const getTodayDateKey = () => istDateFormatter.format(new Date());

export const isPastDate = (date) => toDateKey(date) < getTodayDateKey();

export const getISTDayBounds = (dateKey = getTodayDateKey()) => ({
  startOfDay: new Date(`${dateKey}T00:00:00.000+05:30`),
  endOfDay: new Date(`${dateKey}T23:59:59.999+05:30`),
});

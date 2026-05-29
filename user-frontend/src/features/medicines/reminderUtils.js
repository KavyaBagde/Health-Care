const LEGACY_SLOT_TIMES = {
  morning: "09:00",
  afternoon: "13:00",
  evening: "17:30",
  night: "20:30",
};

const WEEKDAY_ALIASES = {
  sun: 0,
  sunday: 0,
  mon: 1,
  monday: 1,
  tue: 2,
  tues: 2,
  tuesday: 2,
  wed: 3,
  wednesday: 3,
  thu: 4,
  thur: 4,
  thurs: 4,
  thursday: 4,
  fri: 5,
  friday: 5,
  sat: 6,
  saturday: 6,
};

const toDateOnly = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
};

export const normalizeTimeValue = (value) => {
  if (!value) return null;
  const trimmed = String(value).trim().toLowerCase();
  if (LEGACY_SLOT_TIMES[trimmed]) return LEGACY_SLOT_TIMES[trimmed];

  const match = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (Number.isNaN(hours) || Number.isNaN(minutes) || hours > 23 || minutes > 59) return null;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
};

export const getReminderTimes = (reminder) => {
  const source = Array.isArray(reminder?.time_of_day)
    ? reminder.time_of_day
    : String(reminder?.time_of_day || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

  return [...new Set(source.map(normalizeTimeValue).filter(Boolean))].sort();
};

const getCustomDays = (customDays) =>
  String(customDays || "")
    .split(",")
    .map((item) => WEEKDAY_ALIASES[item.trim().toLowerCase()])
    .filter((item) => item !== undefined);

export const isReminderScheduledForDate = (reminder, currentDate = new Date()) => {
  if (!reminder?.is_active) return false;

  const today = toDateOnly(currentDate);
  const start = reminder.start_date ? toDateOnly(reminder.start_date) : null;
  const end = reminder.end_date ? toDateOnly(reminder.end_date) : null;

  if (start && today < start) return false;
  if (end && today > end) return false;

  switch (reminder.repeat_type) {
    case "alternate_days": {
      if (!start) return true;
      const diff = Math.floor((today - start) / 86400000);
      return diff >= 0 && diff % 2 === 0;
    }
    case "custom_days": {
      const allowedDays = getCustomDays(reminder.custom_days);
      return allowedDays.includes(today.getDay());
    }
    case "continuous":
    case "daily":
    default:
      return true;
  }
};

export const getReminderCountForDate = (items, currentDate = new Date()) =>
  (items || []).reduce((total, reminder) => {
    if (!isReminderScheduledForDate(reminder, currentDate)) return total;
    return total + getReminderTimes(reminder).length;
  }, 0);

export const formatReminderTime = (value) => {
  const normalized = normalizeTimeValue(value);
  if (!normalized) return value;
  const [hours, minutes] = normalized.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};

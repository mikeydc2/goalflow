import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  isSameMonth,
  isSameDay,
  isToday,
  differenceInDays,
  isPast,
  startOfDay,
} from "date-fns";

export function getMonthCalendarDays(date: Date): Date[] {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const days: Date[] = [];
  let currentDay = calendarStart;

  while (currentDay <= calendarEnd) {
    days.push(currentDay);
    currentDay = addDays(currentDay, 1);
  }

  return days;
}

export function formatMonthYear(date: Date): string {
  return format(date, "MMMM yyyy");
}

export function formatDayNumber(date: Date): string {
  return format(date, "d");
}

export function formatFullDate(date: Date): string {
  return format(date, "EEEE, MMMM d, yyyy");
}

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(":");
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
}

/**
 * Safely parse a date value that might be null, undefined, or invalid
 * @param value - The date value to parse (could be string, Date, null, or undefined)
 * @returns A valid Date object or null if the value is invalid
 */
export function parseOptionalDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    return isNaN(value.getTime()) ? null : value;
  }
  if (typeof value !== "string" || value.trim() === "") return null;
  const date = new Date(value);
  return isNaN(date.getTime()) ? null : date;
}

/**
 * Check if a date value is valid (not null, undefined, or invalid Date)
 */
export function isValidDateValue(value: string | Date | null | undefined): boolean {
  return parseOptionalDate(value) !== null;
}

/**
 * Format an optional date safely, returning empty string if invalid
 */
export function formatOptionalDate(value: string | Date | null | undefined, formatString: string): string {
  const date = parseOptionalDate(value);
  return date ? format(date, formatString) : "";
}

export function getCountdownText(targetDate: Date | string | null | undefined): string {
  const target = parseOptionalDate(targetDate);
  if (!target) return "";
  
  const today = startOfDay(new Date());
  const targetDay = startOfDay(target);
  const diff = differenceInDays(targetDay, today);

  if (diff < 0) {
    return `Overdue by ${Math.abs(diff)} ${Math.abs(diff) === 1 ? "day" : "days"}`;
  } else if (diff === 0) {
    return "Due today";
  } else if (diff === 1) {
    return "1 day left";
  } else {
    return `${diff} days left`;
  }
}

export function isOverdue(targetDate: Date | string | null | undefined): boolean {
  const target = parseOptionalDate(targetDate);
  if (!target) return false;
  return isPast(startOfDay(target)) && !isToday(target);
}

// Alias for convenience
export { parseOptionalDate as parseDate };

export {
  format,
  startOfMonth,
  endOfMonth,
  addMonths,
  isSameMonth,
  isSameDay,
  isToday,
  startOfDay,
};

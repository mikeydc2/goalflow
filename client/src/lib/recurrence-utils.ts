import { addDays, addWeeks, addMonths, addYears, isBefore, isAfter, isSameDay, startOfDay } from "date-fns";
import type { Event } from "@shared/schema";

export interface RecurringEventInstance {
  event: Event;
  instanceDate: Date;
  isRecurring: boolean;
}

/**
 * Generate recurring event instances for a given date range
 */
export function generateRecurringInstances(
  event: Event,
  startDate: Date,
  endDate: Date
): RecurringEventInstance[] {
  const instances: RecurringEventInstance[] = [];
  
  // If not recurring, just return the original event if it's in range
  if (event.recurrencePattern === "none") {
    const eventDate = startOfDay(new Date(event.date));
    if (!isBefore(eventDate, startOfDay(startDate)) && !isAfter(eventDate, startOfDay(endDate))) {
      instances.push({
        event,
        instanceDate: eventDate,
        isRecurring: false,
      });
    }
    return instances;
  }

  // Generate recurring instances
  let currentDate = startOfDay(new Date(event.date));
  const rangeStart = startOfDay(startDate);
  const rangeEnd = startOfDay(endDate);
  const recurrenceEnd = event.recurrenceEndDate 
    ? startOfDay(new Date(event.recurrenceEndDate))
    : addYears(rangeEnd, 2); // Default: 2 years into the future

  const interval = event.recurrenceInterval || 1;
  const daysOfWeek = event.recurrenceDaysOfWeek 
    ? event.recurrenceDaysOfWeek.split(",").map(d => parseInt(d))
    : [];

  // Generate instances up to recurrence end or range end
  const maxDate = isBefore(recurrenceEnd, rangeEnd) ? recurrenceEnd : rangeEnd;
  const maxIterations = 1000; // Safety limit
  let iterations = 0;

  // For weekly recurrence with specific days, we need to track which week we're in
  if (event.recurrencePattern === "weekly" && daysOfWeek.length > 0) {
    let weekStart = new Date(currentDate);
    
    while (!isAfter(weekStart, maxDate) && iterations < maxIterations) {
      iterations++;
      
      // Check each selected day in this week
      for (const dayOfWeek of daysOfWeek) {
        const instanceDate = new Date(weekStart);
        const daysToAdd = (dayOfWeek - weekStart.getDay() + 7) % 7;
        const checkDate = addDays(instanceDate, daysToAdd);
        
        // Only add if within our date range and not past max date
        if (!isBefore(checkDate, rangeStart) && 
            !isAfter(checkDate, rangeEnd) && 
            !isAfter(checkDate, maxDate)) {
          instances.push({
            event,
            instanceDate: new Date(checkDate),
            isRecurring: true,
          });
        }
      }
      
      // Move to the next interval week
      weekStart = addWeeks(weekStart, interval);
    }
  } else {
    // For other patterns (daily, weekly without specific days, monthly, yearly)
    while (!isAfter(currentDate, maxDate) && iterations < maxIterations) {
      iterations++;

      // Check if this instance is in our target range
      if (!isBefore(currentDate, rangeStart) && !isAfter(currentDate, rangeEnd)) {
        instances.push({
          event,
          instanceDate: new Date(currentDate),
          isRecurring: true,
        });
      }

      // Move to next occurrence
      switch (event.recurrencePattern) {
        case "daily":
          currentDate = addDays(currentDate, interval);
          break;
        case "weekly":
          currentDate = addWeeks(currentDate, interval);
          break;
        case "monthly":
          currentDate = addMonths(currentDate, interval);
          break;
        case "yearly":
          currentDate = addYears(currentDate, interval);
          break;
        default:
          // Safety: break the loop if pattern is unrecognized
          return instances;
      }
    }
  }

  return instances;
}

/**
 * Get all event instances (including recurring) for a date range
 */
export function getAllEventInstances(
  events: Event[],
  startDate: Date,
  endDate: Date
): RecurringEventInstance[] {
  const allInstances: RecurringEventInstance[] = [];
  
  for (const event of events) {
    const instances = generateRecurringInstances(event, startDate, endDate);
    allInstances.push(...instances);
  }
  
  return allInstances;
}

/**
 * Get event instances for a specific day
 */
export function getEventInstancesForDay(
  events: Event[],
  date: Date
): RecurringEventInstance[] {
  const dayStart = startOfDay(date);
  const dayEnd = startOfDay(date);
  
  return getAllEventInstances(events, dayStart, dayEnd);
}

export const RECURRENCE_PATTERNS = [
  { value: "none", label: "Does not repeat" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
] as const;

export const DAYS_OF_WEEK = [
  { value: 0, label: "Sunday", short: "Sun" },
  { value: 1, label: "Monday", short: "Mon" },
  { value: 2, label: "Tuesday", short: "Tue" },
  { value: 3, label: "Wednesday", short: "Wed" },
  { value: 4, label: "Thursday", short: "Thu" },
  { value: 5, label: "Friday", short: "Fri" },
  { value: 6, label: "Saturday", short: "Sat" },
] as const;

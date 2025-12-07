import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, Repeat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getMonthCalendarDays,
  formatMonthYear,
  formatDayNumber,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  startOfDay,
} from "@/lib/date-utils";
import type { Event, Goal, Aim, Project } from "@shared/schema";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { getAllEventInstances } from "@/lib/recurrence-utils";

interface MonthViewProps {
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
  onDayClick: (date: Date) => void;
  onEventReschedule: (eventId: string, newDate: Date) => void;
  events: Event[];
  goals: Goal[];
  aims: Aim[];
  projects: Project[];
}

export function MonthView({
  currentMonth,
  onMonthChange,
  onDayClick,
  onEventReschedule,
  events,
  goals,
  aims,
  projects,
}: MonthViewProps) {
  const [draggedEventId, setDraggedEventId] = useState<string | null>(null);
  const [dragOverDay, setDragOverDay] = useState<string | null>(null);

  const getProjectColor = (projectId: string | null) => {
    if (!projectId) return undefined;
    return projects.find(p => p.id === projectId)?.color;
  };

  const getGoalProjectId = (goalId: string) => {
    return goals.find(g => g.id === goalId)?.projectId;
  };

  const calendarDays = getMonthCalendarDays(currentMonth);
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Generate recurring event instances for the entire month view
  const eventInstances = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calStart = calendarDays[0];
    const calEnd = calendarDays[calendarDays.length - 1];
    
    return getAllEventInstances(events, calStart, calEnd);
  }, [events, currentMonth]);

  const previousMonth = () => onMonthChange(addMonths(currentMonth, -1));
  const nextMonth = () => onMonthChange(addMonths(currentMonth, 1));
  const goToToday = () => onMonthChange(new Date());

  const handleDragStart = (eventId: string, e: React.DragEvent) => {
    setDraggedEventId(eventId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", eventId);
  };

  const handleDragEnd = () => {
    setDraggedEventId(null);
    setDragOverDay(null);
  };

  const handleDragOver = (dayKey: string, e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverDay(dayKey);
  };

  const handleDragLeave = () => {
    setDragOverDay(null);
  };

  const handleDrop = (day: Date, e: React.DragEvent) => {
    e.preventDefault();
    const eventId = e.dataTransfer.getData("text/plain");
    if (eventId && draggedEventId) {
      onEventReschedule(eventId, day);
    }
    setDraggedEventId(null);
    setDragOverDay(null);
  };

  const getItemsForDay = (day: Date) => {
    const dayStart = startOfDay(day);

    const dayEventInstances = eventInstances.filter((instance) =>
      isSameDay(startOfDay(instance.instanceDate), dayStart)
    );

    const dayGoals = goals.filter((goal) =>
      isSameDay(startOfDay(new Date(goal.targetEndDate)), dayStart)
    );

    const dayAims = aims.filter(
      (aim) => aim.dueDate && isSameDay(startOfDay(new Date(aim.dueDate)), dayStart)
    );

    return { eventInstances: dayEventInstances, goals: dayGoals, aims: dayAims };
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-6 gap-4">
        <h1 className="text-2xl font-semibold">{formatMonthYear(currentMonth)}</h1>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={goToToday}
            data-testid="button-today"
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={previousMonth}
            data-testid="button-previous-month"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={nextMonth}
            data-testid="button-next-month"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden flex-1">
        {weekDays.map((day) => (
          <div
            key={day}
            className="bg-card px-2 py-3 text-center text-xs font-semibold uppercase text-muted-foreground"
          >
            {day}
          </div>
        ))}

        {calendarDays.map((day, index) => {
          const { eventInstances: dayEventInstances, goals: dayGoals, aims: dayAims } = getItemsForDay(day);
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isCurrentDay = isToday(day);
          const hasItems = dayEventInstances.length > 0 || dayGoals.length > 0 || dayAims.length > 0;
          const dayKey = format(day, "yyyy-MM-dd");
          const isDragOver = dragOverDay === dayKey;

          return (
            <button
              key={index}
              onClick={() => onDayClick(day)}
              onDragOver={(e) => handleDragOver(dayKey, e)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(day, e)}
              className={`
                bg-background p-2 min-h-24 flex flex-col items-start
                hover-elevate active-elevate-2 transition-colors
                ${!isCurrentMonth ? "text-muted-foreground" : ""}
                ${isCurrentDay ? "bg-accent" : ""}
                ${isDragOver ? "ring-2 ring-primary bg-accent/50" : ""}
              `}
              data-testid={`day-${dayKey}`}
              aria-label={`View details for ${formatDayNumber(day)}`}
            >
              <span
                className={`
                  text-sm font-medium mb-1 relative z-10
                  ${isCurrentDay ? "bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center" : ""}
                `}
              >
                {formatDayNumber(day)}
              </span>

              <div className="w-full space-y-1 overflow-hidden relative z-10">
                {dayEventInstances.slice(0, 2).map((instance, idx) => {
                  const color = getProjectColor(instance.event.projectId);
                  return (
                    <Badge
                      key={`${instance.event.id}-${idx}`}
                      variant="default"
                      draggable={!instance.isRecurring}
                      onDragStart={(e) => !instance.isRecurring && handleDragStart(instance.event.id, e)}
                      onDragEnd={handleDragEnd}
                      className={`
                        text-xs truncate w-full justify-start gap-1
                        ${!instance.isRecurring ? "cursor-grab active:cursor-grabbing" : ""}
                        ${draggedEventId === instance.event.id ? "opacity-50" : ""}
                      `}
                      style={color ? { backgroundColor: color, borderColor: color } : undefined}
                      data-testid={`event-badge-${instance.event.id}`}
                    >
                      {instance.isRecurring && <Repeat className="w-2.5 h-2.5 flex-shrink-0" />}
                      <span className="truncate">{instance.event.title}</span>
                    </Badge>
                  );
                })}

                {dayGoals.slice(0, 1).map((goal) => {
                  const color = getProjectColor(goal.projectId);
                  return (
                    <Badge
                      key={goal.id}
                      variant="secondary"
                      className="text-xs truncate w-full justify-start"
                      style={color ? { backgroundColor: color, borderColor: color, color: 'white' } : undefined}
                      data-testid={`goal-badge-${goal.id}`}
                    >
                      {goal.name}
                    </Badge>
                  );
                })}

                {dayAims.slice(0, 1).map((aim) => {
                  const projectId = getGoalProjectId(aim.goalId);
                  const color = projectId ? getProjectColor(projectId) : undefined;
                  return (
                    <Badge
                      key={aim.id}
                      variant="outline"
                      className="text-xs truncate w-full justify-start"
                      style={color ? { borderColor: color, color: color } : undefined}
                      data-testid={`aim-badge-${aim.id}`}
                    >
                      {aim.name}
                    </Badge>
                  );
                })}

                {dayEventInstances.length + dayGoals.length + dayAims.length > 4 && (
                  <span className="text-xs text-muted-foreground">
                    +{dayEventInstances.length + dayGoals.length + dayAims.length - 4} more
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

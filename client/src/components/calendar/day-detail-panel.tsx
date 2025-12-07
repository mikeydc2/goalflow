import { useState } from "react";
import { X, Calendar, Target, CheckSquare, Link2, Trash2, Repeat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatFullDate, formatTime, startOfDay } from "@/lib/date-utils";
import { isSameDay } from "date-fns";
import type { Event, Goal, Aim, Project } from "@shared/schema";
import { useLocation } from "wouter";
import { EventDialog } from "./event-dialog";
import { getEventInstancesForDay } from "@/lib/recurrence-utils";

interface DayDetailPanelProps {
  date: Date;
  onClose: () => void;
  events: Event[];
  goals: Goal[];
  aims: Aim[];
  projects: Project[];
  onEditEvent?: (eventId: string, data: Record<string, any>) => void;
  onDeleteEvent?: (eventId: string) => void;
}

export function DayDetailPanel({ date, onClose, events, goals, aims, projects, onEditEvent, onDeleteEvent }: DayDetailPanelProps) {
  const [, setLocation] = useLocation();
  const [eventToDelete, setEventToDelete] = useState<{ id: string; title: string; isRecurring: boolean } | null>(null);
  const dayStart = startOfDay(date);

  const dayEventInstances = getEventInstancesForDay(events, date);

  const dayGoals = goals.filter((goal) =>
    isSameDay(startOfDay(new Date(goal.targetEndDate)), dayStart)
  );

  const dayAims = aims.filter(
    (aim) => aim.dueDate && isSameDay(startOfDay(new Date(aim.dueDate)), dayStart)
  );

  const hasItems = dayEventInstances.length > 0 || dayGoals.length > 0 || dayAims.length > 0;

  const navigateToGoal = (goalId: string) => {
    setLocation(`/projects/goals/${goalId}`);
    onClose();
  };

  const navigateToProject = (projectId: string) => {
    setLocation(`/projects/${projectId}`);
    onClose();
  };

  const getProjectName = (projectId: string | null) => {
    if (!projectId) return null;
    return projects.find(p => p.id === projectId)?.name;
  };

  const getGoalName = (goalId: string | null) => {
    if (!goalId) return null;
    return goals.find(g => g.id === goalId)?.name;
  };

  const handleDeleteClick = (event: Event, isRecurring: boolean) => {
    setEventToDelete({ id: event.id, title: event.title, isRecurring });
  };

  const confirmDelete = () => {
    if (eventToDelete) {
      onDeleteEvent?.(eventToDelete.id);
      setEventToDelete(null);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-background border-l shadow-lg z-50 flex flex-col">
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-semibold">{formatFullDate(date)}</h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          data-testid="button-close-panel"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {!hasItems && (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No items scheduled for this day</p>
            </div>
          )}

          {dayEventInstances.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <h3 className="text-sm font-medium">Events</h3>
              </div>
              <div className="space-y-2">
                {dayEventInstances.map((instance, idx) => {
                  const event = instance.event;
                  const projectName = getProjectName(event.projectId);
                  const goalName = getGoalName(event.goalId);
                  const hasLink = projectName || goalName;

                  return (
                    <div
                      key={`${event.id}-${idx}`}
                      className="p-3 rounded-lg border hover-elevate"
                      data-testid={`event-item-${event.id}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{event.title}</h4>
                            {instance.isRecurring && (
                              <Badge variant="outline" className="text-xs">
                                <Repeat className="w-3 h-3 mr-1" />
                                Recurring
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground tabular-nums">
                            {formatTime(event.startTime)} - {formatTime(event.endTime)}
                          </p>
                          {event.notes && (
                            <p className="text-sm mt-2">{event.notes}</p>
                          )}
                          {hasLink && (
                            <div className="flex items-center gap-2 mt-2 text-xs">
                              <Link2 className="w-3 h-3 text-muted-foreground" />
                              {projectName && (
                                <button
                                  onClick={() => navigateToProject(event.projectId!)}
                                  className="text-foreground hover:underline font-medium"
                                  data-testid={`link-event-project-${event.id}`}
                                >
                                  {projectName}
                                </button>
                              )}
                              {projectName && goalName && <span className="text-muted-foreground">→</span>}
                              {goalName && (
                                <button
                                  onClick={() => navigateToGoal(event.goalId!)}
                                  className="text-foreground hover:underline font-medium"
                                  data-testid={`link-event-goal-${event.id}`}
                                >
                                  {goalName}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <EventDialog 
                            event={event}
                            onSubmit={(data) => onEditEvent?.(event.id, data)}
                            trigger="edit"
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteClick(event, instance.isRecurring)}
                            data-testid={`button-delete-event-${event.id}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {dayEventInstances.length > 0 && (dayGoals.length > 0 || dayAims.length > 0) && (
            <Separator />
          )}

          {dayGoals.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-4 h-4 text-muted-foreground" />
                <h3 className="text-sm font-medium">Goal Deadlines</h3>
              </div>
              <div className="space-y-2">
                {dayGoals.map((goal) => (
                  <button
                    key={goal.id}
                    onClick={() => navigateToGoal(goal.id)}
                    className="w-full p-3 rounded-lg border hover-elevate active-elevate-2 text-left"
                    data-testid={`goal-item-${goal.id}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-medium">{goal.name}</h4>
                        {goal.description && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {goal.description}
                          </p>
                        )}
                      </div>
                      <Badge variant="secondary">
                        Goal
                      </Badge>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {dayGoals.length > 0 && dayAims.length > 0 && <Separator />}

          {dayAims.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <CheckSquare className="w-4 h-4 text-muted-foreground" />
                <h3 className="text-sm font-medium">Aims Due</h3>
              </div>
              <div className="space-y-2">
                {dayAims.map((aim) => (
                  <button
                    key={aim.id}
                    onClick={() => navigateToGoal(aim.goalId)}
                    className="w-full p-3 rounded-lg border hover-elevate active-elevate-2 text-left"
                    data-testid={`aim-item-${aim.id}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <h4 className="font-medium">{aim.name}</h4>
                        {aim.description && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {aim.description}
                          </p>
                        )}
                      </div>
                      {aim.completed ? (
                        <Badge variant="outline" className="bg-accent">
                          Done
                        </Badge>
                      ) : (
                        <Badge variant="outline">
                          Aim
                        </Badge>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <AlertDialog open={!!eventToDelete} onOpenChange={(open) => !open && setEventToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {eventToDelete?.isRecurring ? "Delete recurring event?" : "Delete event?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {eventToDelete?.isRecurring ? (
                <>
                  This will delete the entire recurring series "{eventToDelete.title}" 
                  and all of its occurrences. This action cannot be undone.
                </>
              ) : (
                <>
                  This will permanently delete "{eventToDelete?.title}". 
                  This action cannot be undone.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              data-testid="button-confirm-delete"
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {eventToDelete?.isRecurring ? "Delete Series" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

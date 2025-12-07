import { useState } from "react";
import { Plus, Edit } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEventSchema, type InsertEvent, type Project, type Goal, type Event } from "@shared/schema";
import { z } from "zod";
import { RECURRENCE_PATTERNS, DAYS_OF_WEEK } from "@/lib/recurrence-utils";

const eventFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  date: z.string().min(1, "Date is required"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  notes: z.string().default(""),
  projectId: z.string().nullable().optional(),
  goalId: z.string().nullable().optional(),
  recurrencePattern: z.string().default("none"),
  recurrenceInterval: z.coerce.number().min(1).default(1),
  recurrenceEndDate: z.string().nullable().optional(),
  recurrenceDaysOfWeek: z.array(z.number()).default([]),
});

type EventFormValues = z.infer<typeof eventFormSchema>;

interface EventDialogProps {
  onSubmit: (data: InsertEvent) => void;
  defaultDate?: Date;
  event?: Event;
  trigger?: "button" | "edit";
}

export function EventDialog({ onSubmit, defaultDate, event, trigger = "button" }: EventDialogProps) {
  const [open, setOpen] = useState(false);

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: goals = [] } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: event ? {
      title: event.title,
      date: new Date(event.date).toISOString().split("T")[0],
      startTime: event.startTime,
      endTime: event.endTime,
      notes: event.notes,
      projectId: event.projectId || null,
      goalId: event.goalId || null,
      recurrencePattern: event.recurrencePattern || "none",
      recurrenceInterval: event.recurrenceInterval || 1,
      recurrenceEndDate: event.recurrenceEndDate ? new Date(event.recurrenceEndDate).toISOString().split("T")[0] : null,
      recurrenceDaysOfWeek: event.recurrenceDaysOfWeek ? event.recurrenceDaysOfWeek.split(",").map(d => parseInt(d)) : [],
    } : {
      title: "",
      date: defaultDate ? defaultDate.toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
      startTime: "09:00",
      endTime: "10:00",
      notes: "",
      projectId: null,
      goalId: null,
      recurrencePattern: "none",
      recurrenceInterval: 1,
      recurrenceEndDate: null,
      recurrenceDaysOfWeek: [],
    },
  });

  const selectedProjectId = form.watch("projectId");
  const recurrencePattern = form.watch("recurrencePattern");
  const filteredGoals = goals.filter(g => !selectedProjectId || g.projectId === selectedProjectId);

  const handleSubmit = (values: EventFormValues) => {
    // Convert empty strings to null for optional fields
    const payload = {
      ...values,
      projectId: values.projectId || null,
      goalId: values.goalId || null,
      recurrenceEndDate: values.recurrenceEndDate || null,
      recurrenceDaysOfWeek: values.recurrenceDaysOfWeek.length > 0 
        ? values.recurrenceDaysOfWeek.join(",") 
        : null,
    };
    onSubmit(payload as unknown as InsertEvent);
    setOpen(false);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger === "button" ? (
          <Button data-testid="button-add-event">
            <Plus className="w-4 h-4 mr-2" />
            Add Event
          </Button>
        ) : (
          <Button size="sm" variant="outline" data-testid={`button-edit-event-${event?.id}`}>
            <Edit className="w-3 h-3" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{event ? "Edit Event" : "Create Event"}</DialogTitle>
          <DialogDescription>
            {event ? "Update this event's details" : "Add a new event or meeting to your calendar"}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Team meeting"
                      {...field}
                      data-testid="input-event-title"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      {...field}
                      data-testid="input-event-date"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Time</FormLabel>
                    <FormControl>
                      <Input
                        type="time"
                        {...field}
                        data-testid="input-event-start-time"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Time</FormLabel>
                    <FormControl>
                      <Input
                        type="time"
                        {...field}
                        data-testid="input-event-end-time"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add any additional details..."
                      className="resize-none"
                      {...field}
                      data-testid="input-event-notes"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="projectId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Link to Project (optional)</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value === "none" ? null : value);
                      // Clear goal selection when project changes
                      if (value === "none" || value !== selectedProjectId) {
                        form.setValue("goalId", null);
                      }
                    }}
                    value={field.value || "none"}
                  >
                    <FormControl>
                      <SelectTrigger data-testid="select-event-project">
                        <SelectValue placeholder="Select a project" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {projects.map((project) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedProjectId && (
              <FormField
                control={form.control}
                name="goalId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Link to Goal (optional)</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(value === "none" ? null : value)}
                      value={field.value || "none"}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-event-goal">
                          <SelectValue placeholder="Select a goal" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {filteredGoals.map((goal) => (
                          <SelectItem key={goal.id} value={goal.id}>
                            {goal.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="recurrencePattern"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Repeat</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-recurrence-pattern">
                        <SelectValue placeholder="Select recurrence" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {RECURRENCE_PATTERNS.map((pattern) => (
                        <SelectItem key={pattern.value} value={pattern.value}>
                          {pattern.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {recurrencePattern !== "none" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="recurrenceInterval"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Every</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            {...field}
                            data-testid="input-recurrence-interval"
                          />
                        </FormControl>
                        <FormDescription className="text-xs">
                          {recurrencePattern === "daily" && "day(s)"}
                          {recurrencePattern === "weekly" && "week(s)"}
                          {recurrencePattern === "monthly" && "month(s)"}
                          {recurrencePattern === "yearly" && "year(s)"}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="recurrenceEndDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>End Date</FormLabel>
                        <FormControl>
                          <Input
                            type="date"
                            {...field}
                            value={field.value || ""}
                            data-testid="input-recurrence-end-date"
                          />
                        </FormControl>
                        <FormDescription className="text-xs">
                          Optional
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {recurrencePattern === "weekly" && (
                  <FormField
                    control={form.control}
                    name="recurrenceDaysOfWeek"
                    render={() => (
                      <FormItem>
                        <FormLabel>Repeat on</FormLabel>
                        <div className="flex flex-wrap gap-2">
                          {DAYS_OF_WEEK.map((day) => (
                            <FormField
                              key={day.value}
                              control={form.control}
                              name="recurrenceDaysOfWeek"
                              render={({ field }) => (
                                <div className="flex items-center gap-1">
                                  <Checkbox
                                    checked={field.value?.includes(day.value)}
                                    onCheckedChange={(checked) => {
                                      const newValue = checked
                                        ? [...(field.value || []), day.value]
                                        : field.value?.filter((v) => v !== day.value) || [];
                                      field.onChange(newValue);
                                    }}
                                    data-testid={`checkbox-day-${day.value}`}
                                  />
                                  <Label className="text-xs cursor-pointer">
                                    {day.short}
                                  </Label>
                                </div>
                              )}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </>
            )}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                data-testid="button-cancel-event"
              >
                Cancel
              </Button>
              <Button type="submit" data-testid="button-submit-event">
                {event ? "Update Event" : "Create Event"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

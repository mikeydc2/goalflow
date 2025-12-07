import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { MonthView } from "@/components/calendar/month-view";
import { DayDetailPanel } from "@/components/calendar/day-detail-panel";
import { EventDialog } from "@/components/calendar/event-dialog";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Event, Goal, Aim, Project, InsertEvent } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Filter, Download } from "lucide-react";
import { exportEventsToJSON, exportEventsToCSV } from "@/lib/export-utils";

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [showEvents, setShowEvents] = useState(true);
  const [showGoals, setShowGoals] = useState(true);
  const [showAims, setShowAims] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("all");
  const { toast } = useToast();

  const { data: events = [], isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });

  const { data: goals = [], isLoading: goalsLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: aims = [], isLoading: aimsLoading } = useQuery<Aim[]>({
    queryKey: ["/api/aims"],
  });

  const { data: projects = [], isLoading: projectsLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const createEventMutation = useMutation({
    mutationFn: async (data: InsertEvent) => {
      return await apiRequest("POST", "/api/events", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({
        title: "Event created",
        description: "Your event has been added to the calendar",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create event",
        variant: "destructive",
      });
    },
  });

  const rescheduleEventMutation = useMutation({
    mutationFn: async ({ id, newDate }: { id: string; newDate: Date }) => {
      return await apiRequest("PATCH", `/api/events/${id}`, { date: newDate });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({
        title: "Event rescheduled",
        description: "Event has been moved to the new date",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to reschedule event",
        variant: "destructive",
      });
    },
  });

  const updateEventMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, any> }) => {
      return await apiRequest("PATCH", `/api/events/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({
        title: "Event updated",
        description: "Your event has been updated",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update event",
        variant: "destructive",
      });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/events/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({
        title: "Event deleted",
        description: "Your event has been removed",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete event",
        variant: "destructive",
      });
    },
  });

  const handleEventReschedule = (eventId: string, newDate: Date) => {
    rescheduleEventMutation.mutate({ id: eventId, newDate });
  };

  const handleEditEvent = (eventId: string, data: Record<string, any>) => {
    updateEventMutation.mutate({ id: eventId, data });
  };

  const handleDeleteEvent = (eventId: string) => {
    deleteEventMutation.mutate(eventId);
  };

  // Apply filters
  const filteredEvents = showEvents
    ? events.filter(e => selectedProjectId === "all" || e.projectId === selectedProjectId)
    : [];
  
  const filteredGoals = showGoals
    ? goals.filter(g => selectedProjectId === "all" || g.projectId === selectedProjectId)
    : [];
  
  const filteredAims = showAims
    ? aims.filter(a => {
        if (selectedProjectId === "all") return true;
        const goal = goals.find(g => g.id === a.goalId);
        return goal?.projectId === selectedProjectId;
      })
    : [];

  const isLoading = eventsLoading || goalsLoading || aimsLoading || projectsLoading;

  if (isLoading) {
    return (
      <div className="h-full p-6">
        <div className="flex items-center justify-between mb-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-full w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="h-full p-6 flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Calendar</h1>
        <div className="flex items-center gap-2">
          {events.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="default" data-testid="button-export-events">
                  <Download className="w-4 h-4 mr-2" />
                  Export Events
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem
                  onClick={() => exportEventsToJSON(events)}
                  data-testid="button-export-events-json"
                >
                  Export as JSON
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => exportEventsToCSV(events, projects, goals)}
                  data-testid="button-export-events-csv"
                >
                  Export as CSV
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <EventDialog onSubmit={(data) => createEventMutation.mutate(data)} />
        </div>
      </div>

      <Card className="p-4 mb-4">
        <div className="flex items-center gap-6 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">Filters:</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Checkbox
                id="filter-events"
                checked={showEvents}
                onCheckedChange={(checked) => setShowEvents(checked as boolean)}
                data-testid="checkbox-filter-events"
              />
              <Label htmlFor="filter-events" className="cursor-pointer">Events</Label>
            </div>
            
            <div className="flex items-center gap-2">
              <Checkbox
                id="filter-goals"
                checked={showGoals}
                onCheckedChange={(checked) => setShowGoals(checked as boolean)}
                data-testid="checkbox-filter-goals"
              />
              <Label htmlFor="filter-goals" className="cursor-pointer">Goals</Label>
            </div>
            
            <div className="flex items-center gap-2">
              <Checkbox
                id="filter-aims"
                checked={showAims}
                onCheckedChange={(checked) => setShowAims(checked as boolean)}
                data-testid="checkbox-filter-aims"
              />
              <Label htmlFor="filter-aims" className="cursor-pointer">Aims</Label>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="filter-project" className="text-sm">Project:</Label>
            <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
              <SelectTrigger className="w-48" id="filter-project" data-testid="select-filter-project">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Projects</SelectItem>
                {projects.map(project => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      <MonthView
        currentMonth={currentMonth}
        onMonthChange={setCurrentMonth}
        onDayClick={setSelectedDay}
        onEventReschedule={handleEventReschedule}
        events={filteredEvents}
        goals={filteredGoals}
        aims={filteredAims}
        projects={projects}
      />

      {selectedDay && (
        <DayDetailPanel
          date={selectedDay}
          onClose={() => setSelectedDay(null)}
          events={filteredEvents}
          goals={filteredGoals}
          onEditEvent={handleEditEvent}
          onDeleteEvent={handleDeleteEvent}
          aims={filteredAims}
          projects={projects}
        />
      )}
    </div>
  );
}

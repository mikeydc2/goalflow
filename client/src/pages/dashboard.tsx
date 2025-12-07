import { useQuery } from "@tanstack/react-query";
import type { Event, Goal, Aim, Project } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Calendar, Target, CheckCircle2, TrendingUp } from "lucide-react";
import { format, isAfter, isBefore, addDays, startOfDay } from "date-fns";
import { parseDate } from "@/lib/date-utils";
import { Link } from "wouter";

export default function DashboardPage() {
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

  const isLoading = eventsLoading || goalsLoading || aimsLoading || projectsLoading;

  // Calculate overdue items
  const now = new Date();
  const overdueGoals = goals.filter(g => {
    const targetEnd = parseDate(g.targetEndDate);
    if (!targetEnd) return false;
    // Check if all aims are completed
    const goalAims = aims.filter(a => a.goalId === g.id);
    const allAimsComplete = goalAims.length > 0 && goalAims.every(a => a.completed);
    return !allAimsComplete && isBefore(targetEnd, now);
  });
  const overdueAims = aims.filter(a => !a.completed && parseDate(a.dueDate) && isBefore(parseDate(a.dueDate)!, now));
  const overdueEvents = events.filter(e => parseDate(e.date) && isBefore(parseDate(e.date)!, startOfDay(now)));

  // Calculate upcoming items (next 7 days)
  const sevenDaysFromNow = addDays(now, 7);
  const upcomingGoals = goals.filter(g => {
    const targetEnd = parseDate(g.targetEndDate);
    if (!targetEnd || !isAfter(targetEnd, now) || !isBefore(targetEnd, sevenDaysFromNow)) return false;
    // Exclude completed goals (all aims complete)
    const goalAims = aims.filter(a => a.goalId === g.id);
    const allAimsComplete = goalAims.length > 0 && goalAims.every(a => a.completed);
    return !allAimsComplete;
  });
  const upcomingAims = aims.filter(a => {
    if (a.completed) return false;
    const dueDate = parseDate(a.dueDate);
    return dueDate && isAfter(dueDate, now) && isBefore(dueDate, sevenDaysFromNow);
  });
  const upcomingEvents = events.filter(e => {
    const date = parseDate(e.date);
    return date && isAfter(date, now) && isBefore(date, sevenDaysFromNow);
  });

  // Calculate project progress
  const projectsWithProgress = projects.map(project => {
    const projectGoals = goals.filter(g => g.projectId === project.id);
    const projectAims = aims.filter(a => {
      const goal = goals.find(g => g.id === a.goalId);
      return goal?.projectId === project.id;
    });
    const completedGoals = projectGoals.filter(g => {
      const goalAims = aims.filter(a => a.goalId === g.id);
      return goalAims.length > 0 && goalAims.every(a => a.completed);
    }).length;
    const completedAims = projectAims.filter(a => a.completed).length;
    const totalAims = projectAims.length;
    const progress = totalAims > 0 ? Math.round((completedAims / totalAims) * 100) : 0;

    return {
      ...project,
      totalGoals: projectGoals.length,
      completedGoals,
      totalAims,
      completedAims,
      progress,
    };
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="stat-active-projects">{projects.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Goals</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="stat-total-goals">
              {goals.filter(g => {
                const goalAims = aims.filter(a => a.goalId === g.id);
                return goalAims.length > 0 && goalAims.every(a => a.completed);
              }).length} / {goals.length}
            </div>
            <p className="text-xs text-muted-foreground">completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Aims</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="stat-total-aims">
              {aims.filter(a => a.completed).length} / {aims.length}
            </div>
            <p className="text-xs text-muted-foreground">completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="stat-upcoming-events">
              {upcomingEvents.length}
            </div>
            <p className="text-xs text-muted-foreground">this week</p>
          </CardContent>
        </Card>
      </div>

      {/* Overdue Items */}
      {(overdueGoals.length > 0 || overdueAims.length > 0 || overdueEvents.length > 0) && (
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Overdue Items
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {overdueGoals.length > 0 && (
              <div>
                <h3 className="text-sm font-medium mb-2">Goals ({overdueGoals.length})</h3>
                <div className="space-y-2">
                  {overdueGoals.map(goal => (
                    <div key={goal.id} className="flex items-center justify-between p-3 rounded-md bg-muted hover-elevate active-elevate-2 transition-all" data-testid={`overdue-goal-${goal.id}`}>
                      <span className="text-sm font-medium">{goal.name}</span>
                      <Badge variant="destructive">
                        {parseDate(goal.targetEndDate) && format(parseDate(goal.targetEndDate)!, "MMM d")}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {overdueAims.length > 0 && (
              <div>
                <h3 className="text-sm font-medium mb-2">Aims ({overdueAims.length})</h3>
                <div className="space-y-2">
                  {overdueAims.map(aim => (
                    <div key={aim.id} className="flex items-center justify-between p-3 rounded-md bg-muted hover-elevate active-elevate-2 transition-all" data-testid={`overdue-aim-${aim.id}`}>
                      <span className="text-sm font-medium">{aim.name}</span>
                      <Badge variant="destructive">
                        {parseDate(aim.dueDate) && format(parseDate(aim.dueDate)!, "MMM d")}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {overdueEvents.length > 0 && (
              <div>
                <h3 className="text-sm font-medium mb-2">Events ({overdueEvents.length})</h3>
                <div className="space-y-2">
                  {overdueEvents.map(event => (
                    <div key={event.id} className="flex items-center justify-between p-3 rounded-md bg-muted hover-elevate active-elevate-2 transition-all" data-testid={`overdue-event-${event.id}`}>
                      <span className="text-sm font-medium">{event.title}</span>
                      <Badge variant="destructive">
                        {parseDate(event.date) && format(parseDate(event.date)!, "MMM d")}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Upcoming This Week */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming This Week</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {upcomingEvents.length === 0 && upcomingGoals.length === 0 && upcomingAims.length === 0 ? (
            <p className="text-sm text-muted-foreground">No upcoming items this week</p>
          ) : (
            <>
              {upcomingEvents.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium mb-2">Events ({upcomingEvents.length})</h3>
                  <div className="space-y-2">
                    {upcomingEvents.map(event => (
                      <div key={event.id} className="flex items-center justify-between p-3 rounded-md bg-muted hover-elevate active-elevate-2 transition-all" data-testid={`upcoming-event-${event.id}`}>
                        <span className="text-sm font-medium">{event.title}</span>
                        <Badge variant="secondary">
                          {parseDate(event.date) && format(parseDate(event.date)!, "MMM d")}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {upcomingGoals.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium mb-2">Goals ({upcomingGoals.length})</h3>
                  <div className="space-y-2">
                    {upcomingGoals.map(goal => (
                      <div key={goal.id} className="flex items-center justify-between p-3 rounded-md bg-muted hover-elevate active-elevate-2 transition-all" data-testid={`upcoming-goal-${goal.id}`}>
                        <span className="text-sm font-medium">{goal.name}</span>
                        <Badge variant="secondary">
                          {parseDate(goal.targetEndDate) && format(parseDate(goal.targetEndDate)!, "MMM d")}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {upcomingAims.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium mb-2">Aims ({upcomingAims.length})</h3>
                  <div className="space-y-2">
                    {upcomingAims.map(aim => (
                      <div key={aim.id} className="flex items-center justify-between p-3 rounded-md bg-muted hover-elevate active-elevate-2 transition-all" data-testid={`upcoming-aim-${aim.id}`}>
                        <span className="text-sm font-medium">{aim.name}</span>
                        <Badge variant="secondary">
                          {parseDate(aim.dueDate) && format(parseDate(aim.dueDate)!, "MMM d")}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Project Progress */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Project Progress</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projectsWithProgress.map(project => (
            <Card key={project.id} className="hover-elevate transition-all" data-testid={`project-card-${project.id}`}>
              <CardHeader>
                <CardTitle className="text-base">{project.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm mb-3">
                    <span className="text-muted-foreground">Overall Progress</span>
                    <span className="font-semibold text-base">{project.progress}%</span>
                  </div>
                  <Progress value={project.progress} data-testid={`progress-${project.id}`} />
                </div>

                <div className="space-y-2 text-sm pt-2">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Goals</span>
                    <span className="font-medium">{project.completedGoals} / {project.totalGoals}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Aims</span>
                    <span className="font-medium">{project.completedAims} / {project.totalAims}</span>
                  </div>
                </div>

                <Link href="/projects">
                  <Button variant="outline" size="sm" className="w-full mt-2" data-testid={`button-view-project-${project.id}`}>
                    View Details
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}

          {projects.length === 0 && (
            <Card className="md:col-span-2 lg:col-span-3">
              <CardContent className="p-6 text-center">
                <p className="text-muted-foreground">No projects yet. Create one to get started!</p>
                <Link href="/projects">
                  <Button className="mt-4" data-testid="button-create-first-project">
                    Go to Projects
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

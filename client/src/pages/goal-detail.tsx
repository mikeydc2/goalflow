import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useRoute } from "wouter";
import { ChevronRight, Calendar, Target, ArrowLeft, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { AimItem } from "@/components/projects/aim-item";
import { AimDialog } from "@/components/projects/aim-dialog";
import { EditGoalDialog } from "@/components/projects/edit-goal-dialog";
import { DeleteDialog } from "@/components/projects/delete-dialog";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Project, Goal, Aim, InsertAim } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { formatOptionalDate, getCountdownText, isOverdue } from "@/lib/date-utils";

export default function GoalDetailPage() {
  const [, params] = useRoute("/projects/goals/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const goalId = params?.id;

  const { data: goal, isLoading: goalLoading } = useQuery<Goal>({
    queryKey: ["/api/goals", goalId],
    enabled: !!goalId,
  });

  const { data: project, isLoading: projectLoading } = useQuery<Project>({
    queryKey: ["/api/projects", goal?.projectId],
    enabled: !!goal?.projectId,
  });

  const { data: aims = [], isLoading: aimsLoading } = useQuery<Aim[]>({
    queryKey: ["/api/aims"],
  });

  const createAimMutation = useMutation({
    mutationFn: async (data: InsertAim) => {
      return await apiRequest("POST", "/api/aims", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/aims"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals", goalId] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      if (goal?.projectId) {
        queryClient.invalidateQueries({ queryKey: ["/api/projects", goal.projectId] });
      }
      toast({
        title: "Aim created",
        description: "Your new task has been added",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create aim",
        variant: "destructive",
      });
    },
  });

  const updateAimMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Aim> }) => {
      return await apiRequest("PATCH", `/api/aims/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/aims"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals", goalId] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      if (goal?.projectId) {
        queryClient.invalidateQueries({ queryKey: ["/api/projects", goal.projectId] });
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update aim",
        variant: "destructive",
      });
    },
  });

  const updateGoalMutation = useMutation({
    mutationFn: async (data: Partial<Goal>) => {
      return await apiRequest("PATCH", `/api/goals/${goalId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals", goalId] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({
        title: "Goal updated",
        description: "Your changes have been saved",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update goal",
        variant: "destructive",
      });
    },
  });

  const deleteGoalMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/goals/${goalId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({
        title: "Goal deleted",
        description: "The goal and all its tasks have been removed",
      });
      setLocation(project ? `/projects/${project.id}` : "/projects");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete goal",
        variant: "destructive",
      });
    },
  });

  const deleteAimMutation = useMutation({
    mutationFn: async (aimId: string) => {
      return await apiRequest("DELETE", `/api/aims/${aimId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/aims"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals", goalId] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      if (goal?.projectId) {
        queryClient.invalidateQueries({ queryKey: ["/api/projects", goal.projectId] });
      }
      toast({
        title: "Aim deleted",
        description: "The task has been removed",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete aim",
        variant: "destructive",
      });
    },
  });

  const calculateProgress = (): number => {
    const goalAims = aims.filter((a) => a.goalId === goalId);
    if (goalAims.length === 0) return 0;
    const completedAims = goalAims.filter((a) => a.completed).length;
    return (completedAims / goalAims.length) * 100;
  };

  const isLoading = goalLoading || projectLoading || aimsLoading;

  if (isLoading) {
    return (
      <div className="h-full p-6">
        <Skeleton className="h-6 w-96 mb-8" />
        <Skeleton className="h-48 w-full mb-8" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!goal) {
    return (
      <div className="h-full p-6">
        <p className="text-muted-foreground">Goal not found</p>
      </div>
    );
  }

  const goalAims = aims.filter((a) => a.goalId === goalId);
  const progress = calculateProgress();
  const countdown = getCountdownText(goal.targetEndDate);
  const overdue = isOverdue(goal.targetEndDate);

  return (
    <div className="h-full p-6">
      <div className="mb-8">
        <Button
          variant="ghost"
          onClick={() => setLocation(project ? `/projects/${project.id}` : "/projects")}
          className="mb-4"
          data-testid="button-back-to-project"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to {project ? project.name : "Projects"}
        </Button>

        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          <span className="hover-elevate cursor-pointer" onClick={() => setLocation("/projects")}>
            Projects
          </span>
          <ChevronRight className="w-4 h-4" />
          {project && (
            <>
              <span
                className="hover-elevate cursor-pointer"
                onClick={() => setLocation(`/projects/${project.id}`)}
              >
                {project.name}
              </span>
              <ChevronRight className="w-4 h-4" />
            </>
          )}
          <span>{goal.name}</span>
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex items-start justify-between gap-4 mb-2">
              <h1 className="text-2xl font-semibold">{goal.name}</h1>
              <div className="flex items-center gap-2">
                <Badge
                  variant={overdue ? "destructive" : "secondary"}
                  className="shrink-0"
                >
                  {overdue && <AlertCircle className="w-3 h-3 mr-1" />}
                  {countdown}
                </Badge>
                <EditGoalDialog
                  goal={goal}
                  onSubmit={(data) => updateGoalMutation.mutate(data)}
                />
                <DeleteDialog
                  title="Delete Goal"
                  description={`Are you sure you want to delete this goal? This will permanently delete ${goalAims.length} task(s). This action cannot be undone.`}
                  onConfirm={() => deleteGoalMutation.mutate()}
                  testId="button-delete-goal"
                />
              </div>
            </div>
            {goal.description && (
              <p className="text-muted-foreground">{goal.description}</p>
            )}
          </div>

          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">
                {formatOptionalDate(goal.startDate, "MMM d, yyyy")} →{" "}
                {formatOptionalDate(goal.targetEndDate, "MMM d, yyyy")}
              </span>
            </div>
          </div>

          <div className="bg-card p-6 rounded-lg border">
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-muted-foreground" />
                    <span className="font-medium">Goal Progress</span>
                  </div>
                  <span className="text-xl font-semibold">
                    {Math.round(progress)}%
                  </span>
                </div>
                <Progress value={progress} className="h-3" />
                <p className="text-xs text-muted-foreground mt-2">
                  {goalAims.filter((a) => a.completed).length} of {goalAims.length} aims completed
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Tasks</h2>
        <AimDialog
          goalId={goalId!}
          onSubmit={(data) => createAimMutation.mutate(data)}
        />
      </div>

      {goalAims.length === 0 ? (
        <div className="text-center py-12 border rounded-lg">
          <p className="text-muted-foreground mb-4">No tasks yet</p>
          <AimDialog
            goalId={goalId!}
            onSubmit={(data) => createAimMutation.mutate(data)}
          />
        </div>
      ) : (
        <div className="space-y-2">
          {goalAims.map((aim) => (
            <AimItem
              key={aim.id}
              aim={aim}
              onToggle={(id, completed) =>
                updateAimMutation.mutate({ id, data: { completed } })
              }
              onEdit={(payload) => updateAimMutation.mutate(payload)}
              onDelete={() => deleteAimMutation.mutate(aim.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

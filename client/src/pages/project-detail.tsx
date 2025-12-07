import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useRoute } from "wouter";
import { ChevronRight, Calendar, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { GoalCard } from "@/components/projects/goal-card";
import { GoalDialog } from "@/components/projects/goal-dialog";
import { EditProjectDialog } from "@/components/projects/edit-project-dialog";
import { EditGoalDialog } from "@/components/projects/edit-goal-dialog";
import { DeleteDialog } from "@/components/projects/delete-dialog";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Project, Goal, Aim, InsertGoal } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { formatOptionalDate } from "@/lib/date-utils";

export default function ProjectDetailPage() {
  const [, params] = useRoute("/projects/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const projectId = params?.id;

  const { data: project, isLoading: projectLoading } = useQuery<Project>({
    queryKey: ["/api/projects", projectId],
    enabled: !!projectId,
  });

  const { data: goals = [], isLoading: goalsLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: aims = [], isLoading: aimsLoading } = useQuery<Aim[]>({
    queryKey: ["/api/aims"],
  });

  const createGoalMutation = useMutation({
    mutationFn: async (data: InsertGoal) => {
      return await apiRequest("POST", "/api/goals", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({
        title: "Goal created",
        description: "Your new goal has been added",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create goal",
        variant: "destructive",
      });
    },
  });

  const updateProjectMutation = useMutation({
    mutationFn: async (data: Partial<Project>) => {
      return await apiRequest("PATCH", `/api/projects/${projectId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: "Project updated",
        description: "Your changes have been saved",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update project",
        variant: "destructive",
      });
    },
  });

  const deleteProjectMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/projects/${projectId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: "Project deleted",
        description: "The project and all its goals have been removed",
      });
      setLocation("/projects");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete project",
        variant: "destructive",
      });
    },
  });

  const updateGoalMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Goal> }) => {
      return await apiRequest("PATCH", `/api/goals/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId] });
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
    mutationFn: async (goalId: string) => {
      return await apiRequest("DELETE", `/api/goals/${goalId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/aims"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId] });
      toast({
        title: "Goal deleted",
        description: "The goal and all its tasks have been removed",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete goal",
        variant: "destructive",
      });
    },
  });

  const calculateGoalProgress = (goalId: string): number => {
    const goalAims = aims.filter((a) => a.goalId === goalId);
    if (goalAims.length === 0) return 0;
    const completedAims = goalAims.filter((a) => a.completed).length;
    return (completedAims / goalAims.length) * 100;
  };

  const calculateProjectProgress = (): number => {
    const projectGoals = goals.filter((g) => g.projectId === projectId);
    if (projectGoals.length === 0) return 0;

    const goalProgresses = projectGoals.map((goal) => calculateGoalProgress(goal.id));
    return goalProgresses.reduce((sum, p) => sum + p, 0) / goalProgresses.length;
  };

  const isLoading = projectLoading || goalsLoading || aimsLoading;

  if (isLoading) {
    return (
      <div className="h-full p-6">
        <Skeleton className="h-6 w-64 mb-8" />
        <Skeleton className="h-32 w-full mb-8" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="h-full p-6">
        <p className="text-muted-foreground">Project not found</p>
      </div>
    );
  }

  const projectGoals = goals.filter((g) => g.projectId === projectId);

  return (
    <div className="h-full p-6">
      <div className="mb-8">
        <Button
          variant="ghost"
          onClick={() => setLocation("/projects")}
          className="mb-4"
          data-testid="button-back-to-projects"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Projects
        </Button>

        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          <span className="hover-elevate cursor-pointer" onClick={() => setLocation("/projects")}>
            Projects
          </span>
          <ChevronRight className="w-4 h-4" />
          <span>{project.name}</span>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-start justify-between gap-4 mb-2">
              <h1 className="text-2xl font-semibold">{project.name}</h1>
              <div className="flex items-center gap-2">
                <EditProjectDialog
                  project={project}
                  onSubmit={(data) => updateProjectMutation.mutate(data)}
                />
                <DeleteDialog
                  title="Delete Project"
                  description={`Are you sure you want to delete this project? This will permanently delete ${projectGoals.length} goal(s) and ${aims.filter(a => projectGoals.some(g => g.id === a.goalId)).length} task(s). This action cannot be undone.`}
                  onConfirm={() => deleteProjectMutation.mutate()}
                  testId="button-delete-project"
                />
              </div>
            </div>
            {project.description && (
              <p className="text-muted-foreground">{project.description}</p>
            )}
          </div>

          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">
                {formatOptionalDate(project.startDate, "MMM d, yyyy")} →{" "}
                {formatOptionalDate(project.targetEndDate, "MMM d, yyyy")}
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Overall Progress</span>
              <span className="text-sm font-medium text-muted-foreground">
                {Math.round(calculateProjectProgress())}%
              </span>
            </div>
            <Progress value={calculateProjectProgress()} className="h-3" />
          </div>
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Goals</h2>
        <GoalDialog
          projectId={projectId!}
          onSubmit={(data) => createGoalMutation.mutate(data)}
        />
      </div>

      {projectGoals.length === 0 ? (
        <div className="text-center py-12 border rounded-lg">
          <p className="text-muted-foreground mb-4">No goals yet</p>
          <GoalDialog
            projectId={projectId!}
            onSubmit={(data) => createGoalMutation.mutate(data)}
          />
        </div>
      ) : (
        <div className="space-y-3">
          {projectGoals.map((goal) => (
            <div key={goal.id} className="relative group">
              <GoalCard
                goal={goal}
                progress={calculateGoalProgress(goal.id)}
                onClick={() => setLocation(`/projects/goals/${goal.id}`)}
              />
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                <EditGoalDialog
                  goal={goal}
                  onSubmit={(data) => updateGoalMutation.mutate({ id: goal.id, data })}
                />
                <DeleteDialog
                  title="Delete Goal"
                  description={`Are you sure you want to delete this goal? This will permanently delete the goal and all ${aims.filter(a => a.goalId === goal.id).length} associated task(s). This action cannot be undone.`}
                  onConfirm={() => deleteGoalMutation.mutate(goal.id)}
                  testId={`button-delete-goal-${goal.id}`}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

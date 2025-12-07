import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ProjectCard } from "@/components/projects/project-card";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Project, Goal, Aim, InsertProject } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { FolderKanban, Download } from "lucide-react";
import { exportProjectsToJSON, exportProjectsToCSV } from "@/lib/export-utils";

export default function ProjectsPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: projects = [], isLoading: projectsLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: goals = [], isLoading: goalsLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: aims = [], isLoading: aimsLoading } = useQuery<Aim[]>({
    queryKey: ["/api/aims"],
  });

  const createProjectMutation = useMutation({
    mutationFn: async (data: InsertProject) => {
      return await apiRequest("POST", "/api/projects", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: "Project created",
        description: "Your new project has been added",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create project",
        variant: "destructive",
      });
    },
  });

  const calculateProjectProgress = (projectId: string): number => {
    const projectGoals = goals.filter((g) => g.projectId === projectId);
    if (projectGoals.length === 0) return 0;

    const goalProgresses = projectGoals.map((goal) => {
      const goalAims = aims.filter((a) => a.goalId === goal.id);
      if (goalAims.length === 0) return 0;
      const completedAims = goalAims.filter((a) => a.completed).length;
      return (completedAims / goalAims.length) * 100;
    });

    return goalProgresses.reduce((sum, p) => sum + p, 0) / goalProgresses.length;
  };

  const isLoading = projectsLoading || goalsLoading || aimsLoading;

  if (isLoading) {
    return (
      <div className="h-full p-6">
        <div className="flex items-center justify-between mb-6">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-10 w-40" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Projects</h1>
        <div className="flex items-center gap-2">
          {projects.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="default" data-testid="button-export-projects">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem
                  onClick={() => exportProjectsToJSON(projects, goals, aims)}
                  data-testid="button-export-json"
                >
                  Export as JSON
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => exportProjectsToCSV(projects, goals, aims)}
                  data-testid="button-export-csv"
                >
                  Export as CSV
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <ProjectDialog onSubmit={(data) => createProjectMutation.mutate(data)} />
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-center">
          <FolderKanban className="w-16 h-16 text-muted-foreground opacity-50 mb-4" />
          <h2 className="text-xl font-medium mb-2">No projects yet</h2>
          <p className="text-muted-foreground mb-6">
            Create your first project to start organizing your goals
          </p>
          <ProjectDialog onSubmit={(data) => createProjectMutation.mutate(data)} />
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              progress={calculateProjectProgress(project.id)}
              onClick={() => setLocation(`/projects/${project.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

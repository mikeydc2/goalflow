import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Calendar, AlertCircle } from "lucide-react";
import { formatOptionalDate, getCountdownText, isOverdue } from "@/lib/date-utils";
import type { Goal } from "@shared/schema";

interface GoalCardProps {
  goal: Goal;
  progress: number;
  onClick: () => void;
}

export function GoalCard({ goal, progress, onClick }: GoalCardProps) {
  const countdown = getCountdownText(goal.targetEndDate);
  const overdue = isOverdue(goal.targetEndDate);

  return (
    <Card
      className="hover-elevate active-elevate-2 cursor-pointer border-l-4 transition-all"
      onClick={onClick}
      data-testid={`card-goal-${goal.id}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="text-lg">{goal.name}</CardTitle>
            {goal.description && (
              <CardDescription className="line-clamp-2 mt-1">
                {goal.description}
              </CardDescription>
            )}
          </div>
          <Badge
            variant={overdue ? "destructive" : "secondary"}
            className="shrink-0"
          >
            {overdue && <AlertCircle className="w-3 h-3 mr-1" />}
            {countdown}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium">Progress</span>
            <span className="text-xs font-medium text-muted-foreground">
              {Math.round(progress)}%
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>{formatOptionalDate(goal.startDate, "MMM d")}</span>
          </div>
          <span>→</span>
          <div className="flex items-center gap-1">
            <span>{formatOptionalDate(goal.targetEndDate, "MMM d, yyyy")}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

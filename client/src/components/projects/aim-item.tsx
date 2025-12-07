import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Trash2 } from "lucide-react";
import { parseOptionalDate, formatOptionalDate, getCountdownText, isOverdue } from "@/lib/date-utils";
import { EditAimDialog } from "./edit-aim-dialog";
import type { Aim } from "@shared/schema";

interface AimItemProps {
  aim: Aim;
  onToggle: (id: string, completed: boolean) => void;
  onEdit: (payload: { id: string; data: Partial<Aim> }) => void;
  onDelete: () => void;
}

export function AimItem({ aim, onToggle, onEdit, onDelete }: AimItemProps) {
  // Safely parse and validate the due date using centralized utilities
  const dueDate = parseOptionalDate(aim.dueDate);
  const hasDeadline = dueDate !== null;
  const overdue = isOverdue(aim.dueDate);

  return (
    <div
      className="flex items-start gap-3 p-3 rounded-lg border hover-elevate group"
      data-testid={`aim-item-${aim.id}`}
    >
      <Checkbox
        checked={aim.completed}
        onCheckedChange={(checked) => onToggle(aim.id, checked as boolean)}
        className="mt-0.5"
        data-testid={`checkbox-aim-${aim.id}`}
      />
      <div className="flex-1 min-w-0">
        <p
          className={`font-medium ${aim.completed ? "line-through text-muted-foreground" : ""}`}
        >
          {aim.name}
        </p>
        {aim.description && (
          <p className="text-sm text-muted-foreground mt-1">{aim.description}</p>
        )}
        {hasDeadline && (
          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="w-3 h-3" />
              <span>{formatOptionalDate(aim.dueDate, "MMM d, yyyy")}</span>
            </div>
            {!aim.completed && (
              <Badge
                variant={overdue ? "destructive" : "secondary"}
                className="text-xs"
              >
                {getCountdownText(aim.dueDate)}
              </Badge>
            )}
          </div>
        )}
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <EditAimDialog aim={aim} onSubmit={onEdit} />
        <Button
          variant="ghost"
          size="sm"
          onClick={onDelete}
          data-testid={`button-delete-aim-${aim.id}`}
        >
          <Trash2 className="w-3 h-3 text-destructive" />
        </Button>
      </div>
    </div>
  );
}

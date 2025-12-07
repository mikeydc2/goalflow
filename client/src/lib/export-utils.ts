import type { Project, Goal, Aim, Event } from "@shared/schema";
import { format } from "date-fns";
import { parseOptionalDate } from "./date-utils";

export function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportProjectsToJSON(projects: Project[], goals: Goal[], aims: Aim[]) {
  const data = projects.map(project => ({
    ...project,
    goals: goals
      .filter(g => g.projectId === project.id)
      .map(goal => ({
        ...goal,
        aims: aims.filter(a => a.goalId === goal.id),
      })),
  }));

  const json = JSON.stringify(data, null, 2);
  const timestamp = format(new Date(), "yyyy-MM-dd-HHmmss");
  downloadFile(json, `goalflow-projects-${timestamp}.json`, "application/json");
}

export function exportProjectsToCSV(projects: Project[], goals: Goal[], aims: Aim[]) {
  const rows = [
    ["Type", "Name", "Description", "Project", "Goal", "Deadline", "Completed", "Progress"],
  ];

  projects.forEach(project => {
    rows.push([
      "Project",
      project.name,
      project.description || "",
      "",
      "",
      "",
      "",
      "",
    ]);

    const projectGoals = goals.filter(g => g.projectId === project.id);
    projectGoals.forEach(goal => {
      const goalAims = aims.filter(a => a.goalId === goal.id);
      const completedAims = goalAims.filter(a => a.completed).length;
      const progress = goalAims.length > 0 ? `${completedAims}/${goalAims.length}` : "0/0";

      const allAimsComplete = goalAims.length > 0 && goalAims.every(a => a.completed);
      rows.push([
        "Goal",
        goal.name,
        goal.description || "",
        project.name,
        "",
        goal.targetEndDate ? parseOptionalDate(goal.targetEndDate) ? format(parseOptionalDate(goal.targetEndDate)!, "yyyy-MM-dd") : "" : "",
        allAimsComplete ? "Yes" : "No",
        progress,
      ]);

      goalAims.forEach(aim => {
        rows.push([
          "Aim",
          aim.name,
          aim.description || "",
          project.name,
          goal.name,
          aim.dueDate ? parseOptionalDate(aim.dueDate) ? format(parseOptionalDate(aim.dueDate)!, "yyyy-MM-dd") : "" : "",
          aim.completed ? "Yes" : "No",
          "",
        ]);
      });
    });
  });

  const csv = rows.map(row => row.map(cell => `"${cell}"`).join(",")).join("\n");
  const timestamp = format(new Date(), "yyyy-MM-dd-HHmmss");
  downloadFile(csv, `goalflow-projects-${timestamp}.csv`, "text/csv");
}

export function exportEventsToJSON(events: Event[]) {
  const json = JSON.stringify(events, null, 2);
  const timestamp = format(new Date(), "yyyy-MM-dd-HHmmss");
  downloadFile(json, `goalflow-events-${timestamp}.json`, "application/json");
}

export function exportEventsToCSV(events: Event[], projects: Project[], goals: Goal[]) {
  const rows = [
    ["Title", "Date", "Start Time", "End Time", "Description", "Project", "Goal"],
  ];

  events.forEach(event => {
    const project = event.projectId ? projects.find(p => p.id === event.projectId) : null;
    const goal = event.goalId ? goals.find(g => g.id === event.goalId) : null;

    rows.push([
      event.title,
      event.date ? parseOptionalDate(event.date) ? format(parseOptionalDate(event.date)!, "yyyy-MM-dd") : "" : "",
      event.startTime || "",
      event.endTime || "",
      event.notes || "",
      project?.name || "",
      goal?.name || "",
    ]);
  });

  const csv = rows.map(row => row.map(cell => `"${cell}"`).join(",")).join("\n");
  const timestamp = format(new Date(), "yyyy-MM-dd-HHmmss");
  downloadFile(csv, `goalflow-events-${timestamp}.csv`, "text/csv");
}

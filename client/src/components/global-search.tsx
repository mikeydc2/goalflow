import { useState, useMemo } from "react";
import { Search, X, Calendar, Target, CheckSquare, FolderKanban } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import type { Project, Goal, Aim, Event } from "@shared/schema";
import { useLocation } from "wouter";
import { formatFullDate } from "@/lib/date-utils";

interface GlobalSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type SearchResult =
  | { type: "project"; item: Project }
  | { type: "goal"; item: Goal }
  | { type: "aim"; item: Aim }
  | { type: "event"; item: Event };

export function GlobalSearch({ open, onOpenChange }: GlobalSearchProps) {
  const [query, setQuery] = useState("");
  const [, setLocation] = useLocation();

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: goals = [] } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: aims = [] } = useQuery<Aim[]>({
    queryKey: ["/api/aims"],
  });

  const { data: events = [] } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });

  const searchResults = useMemo((): SearchResult[] => {
    if (!query.trim()) return [];

    const lowerQuery = query.toLowerCase();
    const results: SearchResult[] = [];

    // Search projects
    projects.forEach((project) => {
      if (
        project.name.toLowerCase().includes(lowerQuery) ||
        project.description.toLowerCase().includes(lowerQuery)
      ) {
        results.push({ type: "project", item: project });
      }
    });

    // Search goals
    goals.forEach((goal) => {
      if (
        goal.name.toLowerCase().includes(lowerQuery) ||
        goal.description.toLowerCase().includes(lowerQuery)
      ) {
        results.push({ type: "goal", item: goal });
      }
    });

    // Search aims
    aims.forEach((aim) => {
      if (
        aim.name.toLowerCase().includes(lowerQuery) ||
        aim.description.toLowerCase().includes(lowerQuery)
      ) {
        results.push({ type: "aim", item: aim });
      }
    });

    // Search events
    events.forEach((event) => {
      if (
        event.title.toLowerCase().includes(lowerQuery) ||
        event.notes.toLowerCase().includes(lowerQuery)
      ) {
        results.push({ type: "event", item: event });
      }
    });

    return results;
  }, [query, projects, goals, aims, events]);

  const handleResultClick = (result: SearchResult) => {
    switch (result.type) {
      case "project":
        setLocation(`/projects/${result.item.id}`);
        break;
      case "goal":
        setLocation(`/projects/goals/${result.item.id}`);
        break;
      case "aim":
        const aim = result.item as Aim;
        setLocation(`/projects/goals/${aim.goalId}`);
        break;
      case "event":
        setLocation("/calendar");
        break;
    }
    onOpenChange(false);
    setQuery("");
  };

  const getResultIcon = (type: SearchResult["type"]) => {
    switch (type) {
      case "project":
        return <FolderKanban className="w-4 h-4" />;
      case "goal":
        return <Target className="w-4 h-4" />;
      case "aim":
        return <CheckSquare className="w-4 h-4" />;
      case "event":
        return <Calendar className="w-4 h-4" />;
    }
  };

  const getResultBadge = (type: SearchResult["type"]) => {
    switch (type) {
      case "project":
        return <Badge variant="secondary">Project</Badge>;
      case "goal":
        return <Badge variant="secondary">Goal</Badge>;
      case "aim":
        return <Badge variant="outline">Aim</Badge>;
      case "event":
        return <Badge variant="default">Event</Badge>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle className="sr-only">Search</DialogTitle>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, goals, aims, and events..."
              className="pl-9 pr-9"
              autoFocus
              data-testid="input-global-search"
            />
            {query && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                onClick={() => setQuery("")}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-96">
          <div className="p-4 pt-2">
            {query && searchResults.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Search className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No results found for "{query}"</p>
              </div>
            )}

            {!query && (
              <div className="text-center py-8 text-muted-foreground">
                <Search className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Start typing to search...</p>
              </div>
            )}

            {searchResults.length > 0 && (
              <div className="space-y-2">
                {searchResults.map((result, idx) => (
                  <button
                    key={`${result.type}-${idx}`}
                    onClick={() => handleResultClick(result)}
                    className="w-full p-3 rounded-lg border hover-elevate active-elevate-2 text-left"
                    data-testid={`search-result-${result.type}-${idx}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-3 flex-1">
                        {getResultIcon(result.type)}
                        <div className="flex-1">
                          <h4 className="font-medium">
                            {result.type === "event"
                              ? (result.item as Event).title
                              : (result.item as Project | Goal | Aim).name}
                          </h4>
                          {result.type === "event" ? (
                            <p className="text-sm text-muted-foreground mt-1">
                              {formatFullDate(new Date((result.item as Event).date))}
                            </p>
                          ) : (
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {(result.item as Project | Goal | Aim).description}
                            </p>
                          )}
                        </div>
                      </div>
                      {getResultBadge(result.type)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

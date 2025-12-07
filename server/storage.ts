import {
  type Project,
  type InsertProject,
  type Goal,
  type InsertGoal,
  type Aim,
  type InsertAim,
  type Event,
  type InsertEvent,
  projects,
  goals,
  aims,
  events,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { eq } from "drizzle-orm";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

// Get DATABASE_URL from environment variable
function getDatabaseUrl(): string {
  const dbUrl = process.env.DATABASE_URL;
  
  if (!dbUrl) {
    const errorMsg = 
      "❌ DATABASE_URL environment variable is missing!\n\n" +
      "To fix this issue:\n" +
      "1. In your Replit workspace, click on the 'Secrets' tab (🔒 icon in left sidebar)\n" +
      "2. Add a new secret called 'DATABASE_URL'\n" +
      "3. Set its value to your PostgreSQL connection string (from Neon or other provider)\n" +
      "   Format: postgresql://username:password@hostname:port/database?sslmode=require\n" +
      "4. For production deployments, the secret will automatically sync\n\n" +
      "If you already added DATABASE_URL:\n" +
      "- Make sure it's in the 'Secrets' pane (not just environment variables)\n" +
      "- Check that it's enabled for both development and production\n" +
      "- Restart your deployment after adding the secret\n";
    
    console.error(errorMsg);
    throw new Error("DATABASE_URL environment variable is required");
  }
  
  // Validate the connection string format
  if (!dbUrl.startsWith('postgres://') && !dbUrl.startsWith('postgresql://')) {
    const errorMsg = 
      "❌ DATABASE_URL format is invalid!\n" +
      `Current value starts with: ${dbUrl.substring(0, 20)}...\n` +
      "Expected format: postgresql://username:password@hostname:port/database?sslmode=require\n" +
      "Please check your database connection string in the Secrets pane.\n";
    
    console.error(errorMsg);
    throw new Error("DATABASE_URL has invalid format");
  }
  
  return dbUrl;
}

export interface IStorage {
  getProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;

  getGoals(): Promise<Goal[]>;
  getGoal(id: string): Promise<Goal | undefined>;
  getGoalsByProject(projectId: string): Promise<Goal[]>;
  createGoal(goal: InsertGoal): Promise<Goal>;
  updateGoal(id: string, goal: Partial<InsertGoal>): Promise<Goal | undefined>;
  deleteGoal(id: string): Promise<boolean>;

  getAims(): Promise<Aim[]>;
  getAim(id: string): Promise<Aim | undefined>;
  getAimsByGoal(goalId: string): Promise<Aim[]>;
  createAim(aim: InsertAim): Promise<Aim>;
  updateAim(id: string, aim: Partial<InsertAim>): Promise<Aim | undefined>;
  deleteAim(id: string): Promise<boolean>;

  getEvents(): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private projects: Map<string, Project>;
  private goals: Map<string, Goal>;
  private aims: Map<string, Aim>;
  private events: Map<string, Event>;

  constructor() {
    this.projects = new Map();
    this.goals = new Map();
    this.aims = new Map();
    this.events = new Map();
  }

  async getProjects(): Promise<Project[]> {
    return Array.from(this.projects.values());
  }

  async getProject(id: string): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = randomUUID();
    const project: Project = { 
      ...insertProject, 
      id,
      description: insertProject.description ?? "",
      color: insertProject.color ?? "#3b82f6"
    };
    this.projects.set(id, project);
    return project;
  }

  async updateProject(id: string, update: Partial<InsertProject>): Promise<Project | undefined> {
    const project = this.projects.get(id);
    if (!project) return undefined;
    const updated = { ...project, ...update };
    this.projects.set(id, updated);
    return updated;
  }

  async deleteProject(id: string): Promise<boolean> {
    const goals = await this.getGoalsByProject(id);
    for (const goal of goals) {
      await this.deleteGoal(goal.id);
    }
    return this.projects.delete(id);
  }

  async getGoals(): Promise<Goal[]> {
    return Array.from(this.goals.values());
  }

  async getGoal(id: string): Promise<Goal | undefined> {
    return this.goals.get(id);
  }

  async getGoalsByProject(projectId: string): Promise<Goal[]> {
    return Array.from(this.goals.values()).filter((g) => g.projectId === projectId);
  }

  async createGoal(insertGoal: InsertGoal): Promise<Goal> {
    const id = randomUUID();
    const goal: Goal = { 
      ...insertGoal, 
      id,
      description: insertGoal.description ?? ""
    };
    this.goals.set(id, goal);
    return goal;
  }

  async updateGoal(id: string, update: Partial<InsertGoal>): Promise<Goal | undefined> {
    const goal = this.goals.get(id);
    if (!goal) return undefined;
    const updated = { ...goal, ...update };
    this.goals.set(id, updated);
    return updated;
  }

  async deleteGoal(id: string): Promise<boolean> {
    const aims = await this.getAimsByGoal(id);
    for (const aim of aims) {
      await this.deleteAim(aim.id);
    }
    return this.goals.delete(id);
  }

  async getAims(): Promise<Aim[]> {
    return Array.from(this.aims.values());
  }

  async getAim(id: string): Promise<Aim | undefined> {
    return this.aims.get(id);
  }

  async getAimsByGoal(goalId: string): Promise<Aim[]> {
    return Array.from(this.aims.values()).filter((a) => a.goalId === goalId);
  }

  async createAim(insertAim: InsertAim): Promise<Aim> {
    const id = randomUUID();
    const aim: Aim = { 
      ...insertAim, 
      id,
      description: insertAim.description ?? "",
      dueDate: insertAim.dueDate ?? null,
      completed: insertAim.completed ?? false
    };
    this.aims.set(id, aim);
    return aim;
  }

  async updateAim(id: string, update: Partial<InsertAim>): Promise<Aim | undefined> {
    const aim = this.aims.get(id);
    if (!aim) return undefined;
    const updated = { ...aim, ...update };
    this.aims.set(id, updated);
    return updated;
  }

  async deleteAim(id: string): Promise<boolean> {
    return this.aims.delete(id);
  }

  async getEvents(): Promise<Event[]> {
    return Array.from(this.events.values());
  }

  async getEvent(id: string): Promise<Event | undefined> {
    return this.events.get(id);
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const id = randomUUID();
    const event: Event = { 
      ...insertEvent, 
      id,
      notes: insertEvent.notes ?? "",
      projectId: insertEvent.projectId ?? null,
      goalId: insertEvent.goalId ?? null,
      recurrencePattern: insertEvent.recurrencePattern ?? "none",
      recurrenceInterval: insertEvent.recurrenceInterval ?? 1,
      recurrenceEndDate: insertEvent.recurrenceEndDate ?? null,
      recurrenceDaysOfWeek: insertEvent.recurrenceDaysOfWeek ?? null
    };
    this.events.set(id, event);
    return event;
  }

  async updateEvent(id: string, update: Partial<InsertEvent>): Promise<Event | undefined> {
    const event = this.events.get(id);
    if (!event) return undefined;
    const updated = { ...event, ...update };
    this.events.set(id, updated);
    return updated;
  }

  async deleteEvent(id: string): Promise<boolean> {
    return this.events.delete(id);
  }
}

export class DbStorage implements IStorage {
  private db;
  private pool;

  constructor() {
    const databaseUrl = getDatabaseUrl();
    console.log("🔌 Connecting to PostgreSQL database...");
    
    try {
      this.pool = new Pool({ connectionString: databaseUrl });
      this.db = drizzle(this.pool);
    } catch (error) {
      console.error("❌ Failed to initialize database connection:", error);
      throw error;
    }
  }

  // Test database connection
  async testConnection(): Promise<boolean> {
    try {
      // Simple query to verify connection works
      await this.db.select().from(projects).limit(1);
      console.log("✅ Database connection verified successfully");
      return true;
    } catch (error) {
      console.error("❌ Database connection test failed:", error);
      throw new Error(`Failed to connect to database: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async getProjects(): Promise<Project[]> {
    return await this.db.select().from(projects);
  }

  async getProject(id: string): Promise<Project | undefined> {
    const result = await this.db.select().from(projects).where(eq(projects.id, id));
    return result[0];
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const result = await this.db.insert(projects).values({
      ...insertProject,
      description: insertProject.description ?? ""
    }).returning();
    return result[0];
  }

  async updateProject(id: string, update: Partial<InsertProject>): Promise<Project | undefined> {
    const cleanUpdate = Object.fromEntries(
      Object.entries(update).filter(([key, v]) => {
        if (v === undefined) return false;
        if (v === null && key !== 'id') return false;
        return true;
      })
    );
    if (Object.keys(cleanUpdate).length === 0) {
      return await this.getProject(id);
    }
    const result = await this.db.update(projects)
      .set(cleanUpdate)
      .where(eq(projects.id, id))
      .returning();
    return result[0];
  }

  async deleteProject(id: string): Promise<boolean> {
    const result = await this.db.delete(projects).where(eq(projects.id, id)).returning();
    return result.length > 0;
  }

  async getGoals(): Promise<Goal[]> {
    return await this.db.select().from(goals);
  }

  async getGoal(id: string): Promise<Goal | undefined> {
    const result = await this.db.select().from(goals).where(eq(goals.id, id));
    return result[0];
  }

  async getGoalsByProject(projectId: string): Promise<Goal[]> {
    return await this.db.select().from(goals).where(eq(goals.projectId, projectId));
  }

  async createGoal(insertGoal: InsertGoal): Promise<Goal> {
    const result = await this.db.insert(goals).values({
      ...insertGoal,
      description: insertGoal.description ?? ""
    }).returning();
    return result[0];
  }

  async updateGoal(id: string, update: Partial<InsertGoal>): Promise<Goal | undefined> {
    const cleanUpdate = Object.fromEntries(
      Object.entries(update).filter(([key, v]) => {
        if (v === undefined) return false;
        if (v === null && key !== 'id') return false;
        return true;
      })
    );
    if (Object.keys(cleanUpdate).length === 0) {
      return await this.getGoal(id);
    }
    const result = await this.db.update(goals)
      .set(cleanUpdate)
      .where(eq(goals.id, id))
      .returning();
    return result[0];
  }

  async deleteGoal(id: string): Promise<boolean> {
    const result = await this.db.delete(goals).where(eq(goals.id, id)).returning();
    return result.length > 0;
  }

  async getAims(): Promise<Aim[]> {
    return await this.db.select().from(aims);
  }

  async getAim(id: string): Promise<Aim | undefined> {
    const result = await this.db.select().from(aims).where(eq(aims.id, id));
    return result[0];
  }

  async getAimsByGoal(goalId: string): Promise<Aim[]> {
    return await this.db.select().from(aims).where(eq(aims.goalId, goalId));
  }

  async createAim(insertAim: InsertAim): Promise<Aim> {
    const result = await this.db.insert(aims).values({
      ...insertAim,
      description: insertAim.description ?? "",
      dueDate: insertAim.dueDate ?? null,
      completed: insertAim.completed ?? false
    }).returning();
    return result[0];
  }

  async updateAim(id: string, update: Partial<InsertAim>): Promise<Aim | undefined> {
    const cleanUpdate = Object.fromEntries(
      Object.entries(update).filter(([key, v]) => {
        if (v === undefined) return false;
        if (v === null && !['dueDate', 'id'].includes(key)) return false;
        return true;
      })
    );
    if (Object.keys(cleanUpdate).length === 0) {
      return await this.getAim(id);
    }
    const result = await this.db.update(aims)
      .set(cleanUpdate)
      .where(eq(aims.id, id))
      .returning();
    return result[0];
  }

  async deleteAim(id: string): Promise<boolean> {
    const result = await this.db.delete(aims).where(eq(aims.id, id)).returning();
    return result.length > 0;
  }

  async getEvents(): Promise<Event[]> {
    return await this.db.select().from(events);
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const result = await this.db.select().from(events).where(eq(events.id, id));
    return result[0];
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const result = await this.db.insert(events).values({
      ...insertEvent,
      notes: insertEvent.notes ?? "",
      projectId: insertEvent.projectId ?? null,
      goalId: insertEvent.goalId ?? null
    }).returning();
    return result[0];
  }

  async updateEvent(id: string, update: Partial<InsertEvent>): Promise<Event | undefined> {
    const cleanUpdate = Object.fromEntries(
      Object.entries(update).filter(([key, v]) => {
        if (v === undefined) return false;
        if (v === null && !['projectId', 'goalId', 'id'].includes(key)) return false;
        return true;
      })
    );
    if (Object.keys(cleanUpdate).length === 0) {
      return await this.getEvent(id);
    }
    const result = await this.db.update(events)
      .set(cleanUpdate)
      .where(eq(events.id, id))
      .returning();
    return result[0];
  }

  async deleteEvent(id: string): Promise<boolean> {
    const result = await this.db.delete(events).where(eq(events.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DbStorage();

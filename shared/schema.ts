import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Projects table
export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  startDate: timestamp("start_date").notNull(),
  targetEndDate: timestamp("target_end_date").notNull(),
  color: text("color").notNull().default("#3b82f6"),
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
}).extend({
  startDate: z.coerce.date(),
  targetEndDate: z.coerce.date(),
});

export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;

// Goals table
export const goals = pgTable("goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  startDate: timestamp("start_date").notNull(),
  targetEndDate: timestamp("target_end_date").notNull(),
});

export const insertGoalSchema = createInsertSchema(goals).omit({
  id: true,
}).extend({
  startDate: z.coerce.date(),
  targetEndDate: z.coerce.date(),
});

export type InsertGoal = z.infer<typeof insertGoalSchema>;
export type Goal = typeof goals.$inferSelect;

// Aims table (tasks within goals)
export const aims = pgTable("aims", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  goalId: varchar("goal_id").notNull().references(() => goals.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  dueDate: timestamp("due_date"),
  completed: boolean("completed").notNull().default(false),
});

export const insertAimSchema = createInsertSchema(aims).omit({
  id: true,
}).extend({
  dueDate: z.coerce.date().nullable().optional(),
});

export type InsertAim = z.infer<typeof insertAimSchema>;
export type Aim = typeof aims.$inferSelect;

// Events table (calendar events/meetings)
export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  date: timestamp("date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  notes: text("notes").notNull().default(""),
  projectId: varchar("project_id").references(() => projects.id, { onDelete: "set null" }),
  goalId: varchar("goal_id").references(() => goals.id, { onDelete: "set null" }),
  recurrencePattern: text("recurrence_pattern").notNull().default("none"),
  recurrenceInterval: integer("recurrence_interval").notNull().default(1),
  recurrenceEndDate: timestamp("recurrence_end_date"),
  recurrenceDaysOfWeek: text("recurrence_days_of_week"),
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
}).extend({
  date: z.coerce.date(),
  projectId: z.string().nullable().optional(),
  goalId: z.string().nullable().optional(),
  recurrenceEndDate: z.coerce.date().nullable().optional(),
});

export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;

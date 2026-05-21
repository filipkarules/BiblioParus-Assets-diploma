import { pgTable, text, serial, timestamp, integer, pgEnum, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { subjectsTable } from "./subjects";

export const difficultyEnum = pgEnum("difficulty_level", ["easy", "medium", "hard"]);
export const materialStatusEnum = pgEnum("material_status", ["draft", "published", "archived"]);

export const materialsTable = pgTable("materials", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  content: text("content"),
  subjectId: integer("subject_id").notNull().references(() => subjectsTable.id),
  authorId: integer("author_id").notNull().references(() => usersTable.id),
  teacherName: text("teacher_name"),
  semester: text("semester"),
  difficulty: difficultyEnum("difficulty").notNull().default("medium"),
  tags: text("tags").array().notNull().default([]),
  status: materialStatusEnum("status").notNull().default("draft"),
  viewCount: integer("view_count").notNull().default(0),
  averageRating: real("average_rating"),
  ratingsCount: integer("ratings_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertMaterialSchema = createInsertSchema(materialsTable).omit({ id: true, createdAt: true, updatedAt: true, viewCount: true, averageRating: true, ratingsCount: true });
export type InsertMaterial = z.infer<typeof insertMaterialSchema>;
export type Material = typeof materialsTable.$inferSelect;

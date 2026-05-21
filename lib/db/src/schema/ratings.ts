import { pgTable, timestamp, integer, primaryKey } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { materialsTable } from "./materials";

export const ratingsTable = pgTable("ratings", {
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  materialId: integer("material_id").notNull().references(() => materialsTable.id, { onDelete: "cascade" }),
  value: integer("value").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  primaryKey({ columns: [t.userId, t.materialId] }),
]);

export type Rating = typeof ratingsTable.$inferSelect;

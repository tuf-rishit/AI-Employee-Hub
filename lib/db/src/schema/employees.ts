import { pgTable, serial, text, integer, real, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const roleEnum = pgEnum("role", ["admin", "hr_manager", "team_lead", "employee"]);
export const statusEnum = pgEnum("employee_status", ["active", "on_leave", "inactive"]);

export const employeesTable = pgTable("employees", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("employee"),
  department: text("department").notNull(),
  status: statusEnum("status").notNull().default("active"),
  profileImage: text("profile_image"),
  phone: text("phone"),
  location: text("location"),
  joinDate: text("join_date"),
  salary: real("salary"),
  productivityScore: real("productivity_score"),
  xpPoints: integer("xp_points").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertEmployeeSchema = createInsertSchema(employeesTable).omit({ id: true, createdAt: true });
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type Employee = typeof employeesTable.$inferSelect;

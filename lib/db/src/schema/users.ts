import { pgTable, bigserial, varchar, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  userId: bigserial("user_id", { mode: "number" }).primaryKey(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  roleName: varchar("role_name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 30 }).unique(),
  email: varchar("email", { length: 150 }).unique(),
  password: varchar("password", { length: 255 }),
  emailVerified: boolean("email_verified").default(false),
  phoneVerified: boolean("phone_verified").default(false),
  buyerId: integer("buyer_id"),
  supplierId: integer("supplier_id"),
  activeFlag: boolean("active_flag").default(true).notNull(),
  lastLoginAt: timestamp("last_login_at"),
  lastLoginIp: varchar("last_login_ip", { length: 45 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ userId: true, createdAt: true, updatedAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;

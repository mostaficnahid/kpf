import { pgTable, bigserial, varchar, boolean, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const zonesTable = pgTable("zones", {
  zoneId: bigserial("zone_id", { mode: "number" }).primaryKey(),
  zoneName: varchar("zone_name", { length: 150 }).unique().notNull(),
  areaCluster: varchar("area_cluster", { length: 150 }),
  serviceableFlag: boolean("serviceable_flag").default(true).notNull(),
  densityPriorityRank: integer("density_priority_rank").default(0),
  deliveryWindowNotes: text("delivery_window_notes"),
  activeFlag: boolean("active_flag").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertZoneSchema = createInsertSchema(zonesTable).omit({ zoneId: true, createdAt: true });
export type InsertZone = z.infer<typeof insertZoneSchema>;
export type Zone = typeof zonesTable.$inferSelect;

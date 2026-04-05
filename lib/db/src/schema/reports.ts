import { pgTable, bigserial, date, integer, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const reportingSnapshotsTable = pgTable("reporting_snapshots", {
  snapshotId: bigserial("snapshot_id", { mode: "number" }).primaryKey(),
  reportDate: date("report_date").notNull().unique(),
  gmv: numeric("gmv", { precision: 16, scale: 2 }).notNull().default("0"),
  ordersCompleted: integer("orders_completed").notNull().default(0),
  ordersCreated: integer("orders_created").notNull().default(0),
  rfqsCreated: integer("rfqs_created").notNull().default(0),
  rfqsFulfilled: integer("rfqs_fulfilled").notNull().default(0),
  buyersServed: integer("buyers_served").notNull().default(0),
  suppliersUsed: integer("suppliers_used").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSnapshotSchema = createInsertSchema(reportingSnapshotsTable).omit({ snapshotId: true, createdAt: true });
export type InsertSnapshot = z.infer<typeof insertSnapshotSchema>;
export type ReportingSnapshot = typeof reportingSnapshotsTable.$inferSelect;

import { pgTable, bigserial, varchar, boolean, integer, text, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const suppliersTable = pgTable("suppliers", {
  supplierId: bigserial("supplier_id", { mode: "number" }).primaryKey(),
  supplierCode: varchar("supplier_code", { length: 100 }).unique(),
  supplierName: varchar("supplier_name", { length: 255 }).notNull(),
  supplierType: varchar("supplier_type", { length: 100 }),
  zoneId: integer("zone_id"),
  primaryContactName: varchar("primary_contact_name", { length: 150 }),
  primaryContactPhone: varchar("primary_contact_phone", { length: 30 }),
  whatsappNumber: varchar("whatsapp_number", { length: 30 }),
  onboardingStatus: varchar("onboarding_status", { length: 50 }).notNull().default("prospect"),
  contractStatus: varchar("contract_status", { length: 50 }).notNull().default("draft"),
  reliabilityScore: numeric("reliability_score", { precision: 5, scale: 2 }),
  qualityScore: numeric("quality_score", { precision: 5, scale: 2 }),
  responseScore: numeric("response_score", { precision: 5, scale: 2 }),
  disputeScore: numeric("dispute_score", { precision: 5, scale: 2 }),
  routingTier: varchar("routing_tier", { length: 100 }),
  payoutDetailsRef: varchar("payout_details_ref", { length: 150 }),
  smsOptedIn: boolean("sms_opted_in").default(false),
  activeFlag: boolean("active_flag").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertSupplierSchema = createInsertSchema(suppliersTable).omit({ supplierId: true, createdAt: true, updatedAt: true });
export type InsertSupplier = z.infer<typeof insertSupplierSchema>;
export type Supplier = typeof suppliersTable.$inferSelect;

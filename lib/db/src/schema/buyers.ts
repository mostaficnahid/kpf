import { pgTable, bigserial, varchar, text, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const buyersTable = pgTable("buyers", {
  buyerId: bigserial("buyer_id", { mode: "number" }).primaryKey(),
  buyerCode: varchar("buyer_code", { length: 100 }).unique(),
  businessName: varchar("business_name", { length: 255 }).notNull(),
  segmentType: varchar("segment_type", { length: 50 }).notNull().default("restaurant"),
  zoneId: integer("zone_id"),
  outletName: varchar("outlet_name", { length: 255 }),
  outletAddress: text("outlet_address"),
  primaryContactName: varchar("primary_contact_name", { length: 150 }),
  primaryContactPhone: varchar("primary_contact_phone", { length: 30 }),
  whatsappNumber: varchar("whatsapp_number", { length: 30 }),
  receivingContactName: varchar("receiving_contact_name", { length: 150 }),
  receivingContactPhone: varchar("receiving_contact_phone", { length: 30 }),
  onboardingStatus: varchar("onboarding_status", { length: 50 }).notNull().default("prospect"),
  rfqPrivilegeLevel: varchar("rfq_privilege_level", { length: 100 }),
  paymentPrivilegeLevel: varchar("payment_privilege_level", { length: 100 }),
  serviceNotes: text("service_notes"),
  smsOptedIn: boolean("sms_opted_in").default(false),
  activeFlag: boolean("active_flag").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertBuyerSchema = createInsertSchema(buyersTable).omit({ buyerId: true, createdAt: true, updatedAt: true });
export type InsertBuyer = z.infer<typeof insertBuyerSchema>;
export type Buyer = typeof buyersTable.$inferSelect;

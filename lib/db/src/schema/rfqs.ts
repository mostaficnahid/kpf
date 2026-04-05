import { pgTable, bigserial, varchar, boolean, integer, date, timestamp, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const rfqsTable = pgTable("rfqs", {
  rfqId: bigserial("rfq_id", { mode: "number" }).primaryKey(),
  requestId: integer("request_id"),
  buyerId: integer("buyer_id").notNull(),
  linkedOrderId: integer("linked_order_id"),
  rfqClass: varchar("rfq_class", { length: 50 }).notNull().default("standard"),
  sensitiveFlag: boolean("sensitive_flag").default(false),
  zoneId: integer("zone_id"),
  requestedDeliveryDate: date("requested_delivery_date"),
  requestedDeliveryWindow: varchar("requested_delivery_window", { length: 100 }),
  quoteDeadlineAt: timestamp("quote_deadline_at").notNull(),
  buyerApprovalRequiredFlag: boolean("buyer_approval_required_flag").default(true),
  buyerApprovalStatus: varchar("buyer_approval_status", { length: 50 }).default("pending"),
  routeReadinessStatus: varchar("route_readiness_status", { length: 50 }).default("pending"),
  routingStatus: varchar("routing_status", { length: 50 }).notNull().default("not_started"),
  awardStatus: varchar("award_status", { length: 50 }).notNull().default("not_ready"),
  cancellationReasonCode: varchar("cancellation_reason_code", { length: 100 }),
  pdfRef: varchar("pdf_ref", { length: 255 }),
  createdByUserId: integer("created_by_user_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const rfqLinesTable = pgTable("rfq_lines", {
  rfqLineId: bigserial("rfq_line_id", { mode: "number" }).primaryKey(),
  rfqId: integer("rfq_id").notNull(),
  requestLineId: integer("request_line_id"),
  lineNo: integer("line_no").notNull(),
  itemDescription: varchar("item_description", { length: 255 }).notNull(),
  normalizedItemId: integer("normalized_item_id"),
  category: varchar("category", { length: 150 }),
  brandRequirement: varchar("brand_requirement", { length: 150 }),
  acceptableSubstituteFlag: boolean("acceptable_substitute_flag").default(false),
  unit: varchar("unit", { length: 50 }),
  packSize: varchar("pack_size", { length: 50 }),
  quantityRequested: varchar("quantity_requested", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const rfqInvitationsTable = pgTable("rfq_invitations", {
  invitationId: bigserial("invitation_id", { mode: "number" }).primaryKey(),
  rfqId: integer("rfq_id").notNull(),
  supplierId: integer("supplier_id").notNull(),
  invitationStatus: varchar("invitation_status", { length: 50 }).notNull().default("sent"),
  sentAt: timestamp("sent_at").defaultNow(),
  responseDeadlineAt: timestamp("response_deadline_at"),
  respondedAt: timestamp("responded_at"),
  declineReason: text("decline_reason"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertRfqSchema = createInsertSchema(rfqsTable).omit({ rfqId: true, createdAt: true, updatedAt: true });
export const insertRfqLineSchema = createInsertSchema(rfqLinesTable).omit({ rfqLineId: true, createdAt: true });
export const insertRfqInvitationSchema = createInsertSchema(rfqInvitationsTable).omit({ invitationId: true, createdAt: true });
export type InsertRfq = z.infer<typeof insertRfqSchema>;
export type InsertRfqLine = z.infer<typeof insertRfqLineSchema>;
export type Rfq = typeof rfqsTable.$inferSelect;
export type RfqLine = typeof rfqLinesTable.$inferSelect;
export type RfqInvitation = typeof rfqInvitationsTable.$inferSelect;

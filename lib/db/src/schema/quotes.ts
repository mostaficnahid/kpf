import { pgTable, bigserial, varchar, boolean, integer, timestamp, text, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const quotesTable = pgTable("quotes", {
  quoteId: bigserial("quote_id", { mode: "number" }).primaryKey(),
  rfqId: integer("rfq_id").notNull(),
  supplierId: integer("supplier_id").notNull(),
  invitationId: integer("invitation_id"),
  quoteReceivedAt: timestamp("quote_received_at").defaultNow(),
  quoteValidUntil: timestamp("quote_valid_until"),
  deliveryCommitmentNote: text("delivery_commitment_note"),
  partialSupplyOfferedFlag: boolean("partial_supply_offered_flag").default(false),
  overallNotes: text("overall_notes"),
  rawQuoteAttachmentRef: varchar("raw_quote_attachment_ref", { length: 255 }),
  pdfRef: varchar("pdf_ref", { length: 255 }),
  normalizationStatus: varchar("normalization_status", { length: 50 }).notNull().default("pending"),
  evaluationStatus: varchar("evaluation_status", { length: 50 }).notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const quoteLinesTable = pgTable("quote_lines", {
  quoteLineId: bigserial("quote_line_id", { mode: "number" }).primaryKey(),
  quoteId: integer("quote_id").notNull(),
  rfqLineId: integer("rfq_line_id").notNull(),
  supplierItemDescription: varchar("supplier_item_description", { length: 255 }),
  quotedBrand: varchar("quoted_brand", { length: 150 }),
  quotedUnit: varchar("quoted_unit", { length: 50 }),
  quotedPackSize: varchar("quoted_pack_size", { length: 50 }),
  quotedQuantity: numeric("quoted_quantity", { precision: 14, scale: 3 }),
  unitPrice: numeric("unit_price", { precision: 14, scale: 2 }),
  totalPrice: numeric("total_price", { precision: 14, scale: 2 }),
  substituteOfferedFlag: boolean("substitute_offered_flag").default(false),
  availabilityStatus: varchar("availability_status", { length: 100 }),
  comparisonRank: integer("comparison_rank"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertQuoteSchema = createInsertSchema(quotesTable).omit({ quoteId: true, createdAt: true });
export const insertQuoteLineSchema = createInsertSchema(quoteLinesTable).omit({ quoteLineId: true, createdAt: true });
export type InsertQuote = z.infer<typeof insertQuoteSchema>;
export type Quote = typeof quotesTable.$inferSelect;
export type QuoteLine = typeof quoteLinesTable.$inferSelect;

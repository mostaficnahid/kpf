import { pgTable, bigserial, varchar, text, boolean, integer, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const requestsTable = pgTable("requests", {
  requestId: bigserial("request_id", { mode: "number" }).primaryKey(),
  buyerId: integer("buyer_id").notNull(),
  sourceChannel: varchar("source_channel", { length: 50 }).notNull().default("web"),
  sourceMessageRef: varchar("source_message_ref", { length: 255 }),
  rawRequestText: text("raw_request_text"),
  requestTypeGuess: varchar("request_type_guess", { length: 50 }),
  urgencyClass: varchar("urgency_class", { length: 50 }).notNull().default("standard"),
  zoneId: integer("zone_id"),
  requestedDeliveryDate: date("requested_delivery_date"),
  requestedDeliveryWindow: varchar("requested_delivery_window", { length: 100 }),
  currentTopLevelState: varchar("current_top_level_state", { length: 100 }).notNull().default("intake"),
  currentQueue: varchar("current_queue", { length: 100 }).notNull().default("ops_inbox"),
  currentOwnerUserId: integer("current_owner_user_id"),
  seriousnessFlag: boolean("seriousness_flag").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const requestLinesTable = pgTable("request_lines", {
  requestLineId: bigserial("request_line_id", { mode: "number" }).primaryKey(),
  requestId: integer("request_id").notNull(),
  lineNo: integer("line_no").notNull().default(1),
  itemDescription: varchar("item_description", { length: 255 }).notNull(),
  quantityRequested: varchar("quantity_requested", { length: 50 }),
  unit: varchar("unit", { length: 50 }),
  urgencyClass: varchar("urgency_class", { length: 50 }).notNull().default("standard"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertRequestSchema = createInsertSchema(requestsTable).omit({ requestId: true, createdAt: true, updatedAt: true });
export const insertRequestLineSchema = createInsertSchema(requestLinesTable).omit({ requestLineId: true, createdAt: true });
export type InsertRequest = z.infer<typeof insertRequestSchema>;
export type InsertRequestLine = z.infer<typeof insertRequestLineSchema>;
export type Request = typeof requestsTable.$inferSelect;
export type RequestLine = typeof requestLinesTable.$inferSelect;

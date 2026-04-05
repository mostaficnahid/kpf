import { pgTable, bigserial, varchar, boolean, integer, timestamp, text, numeric, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ordersTable = pgTable("orders", {
  orderId: bigserial("order_id", { mode: "number" }).primaryKey(),
  orderRef: varchar("order_ref", { length: 100 }).unique().notNull(),
  buyerId: integer("buyer_id").notNull(),
  selectedSupplierId: integer("selected_supplier_id"),
  sourceRfqId: integer("source_rfq_id"),
  zoneId: integer("zone_id"),
  topLevelState: varchar("top_level_state", { length: 100 }).notNull().default("request_received"),
  currentQueue: varchar("current_queue", { length: 100 }).notNull().default("ops_inbox"),
  urgencyClass: varchar("urgency_class", { length: 50 }).notNull().default("standard"),
  orderTotal: numeric("order_total", { precision: 14, scale: 2 }),
  paymentOverlayStatus: varchar("payment_overlay_status", { length: 50 }),
  requestedDeliveryDate: date("requested_delivery_date"),
  currentOwnerUserId: integer("current_owner_user_id"),
  closedAt: timestamp("closed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const orderLinesTable = pgTable("order_lines", {
  orderLineId: bigserial("order_line_id", { mode: "number" }).primaryKey(),
  orderId: integer("order_id").notNull(),
  rfqLineId: integer("rfq_line_id"),
  supplierId: integer("supplier_id"),
  itemDescription: varchar("item_description", { length: 255 }).notNull(),
  category: varchar("category", { length: 150 }),
  unit: varchar("unit", { length: 50 }),
  packSize: varchar("pack_size", { length: 50 }),
  quantity: numeric("quantity", { precision: 14, scale: 3 }),
  unitPrice: numeric("unit_price", { precision: 14, scale: 2 }),
  lineTotal: numeric("line_total", { precision: 14, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const stateTransitionsTable = pgTable("state_transitions", {
  transitionId: bigserial("transition_id", { mode: "number" }).primaryKey(),
  orderId: integer("order_id").notNull(),
  fromState: varchar("from_state", { length: 100 }).notNull(),
  toState: varchar("to_state", { length: 100 }).notNull(),
  triggeredBy: varchar("triggered_by", { length: 100 }).notNull().default("operator_manual"),
  actorUserId: integer("actor_user_id"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({ orderId: true, createdAt: true, updatedAt: true });
export const insertOrderLineSchema = createInsertSchema(orderLinesTable).omit({ orderLineId: true, createdAt: true });
export const insertStateTransitionSchema = createInsertSchema(stateTransitionsTable).omit({ transitionId: true, createdAt: true });

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;
export type OrderLine = typeof orderLinesTable.$inferSelect;
export type StateTransition = typeof stateTransitionsTable.$inferSelect;

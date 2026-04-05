import { pgTable, bigserial, varchar, boolean, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const skuItemDefinitionsTable = pgTable("sku_item_definitions", {
  itemId: bigserial("item_id", { mode: "number" }).primaryKey(),
  canonicalItemName: varchar("canonical_item_name", { length: 255 }).notNull(),
  category: varchar("category", { length: 150 }).notNull(),
  defaultUnit: varchar("default_unit", { length: 50 }),
  defaultPackSize: varchar("default_pack_size", { length: 50 }),
  brandSensitivityFlag: boolean("brand_sensitivity_flag").default(false),
  substitutionSensitivityFlag: boolean("substitution_sensitivity_flag").default(false),
  perishabilityFlag: boolean("perishability_flag").default(false),
  qcClass: varchar("qc_class", { length: 100 }),
  imageRef: varchar("image_ref", { length: 255 }),
  notes: text("notes"),
  activeFlag: boolean("active_flag").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSkuItemSchema = createInsertSchema(skuItemDefinitionsTable).omit({ itemId: true, createdAt: true });
export type InsertSkuItem = z.infer<typeof insertSkuItemSchema>;
export type SkuItem = typeof skuItemDefinitionsTable.$inferSelect;

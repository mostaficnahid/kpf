import { db, zonesTable, buyersTable, suppliersTable, usersTable, skuItemDefinitionsTable, ordersTable, rfqsTable, rfqLinesTable, rfqInvitationsTable, quotesTable, quoteLinesTable } from "./index";
import { sql } from "drizzle-orm";
import crypto from "crypto";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "komekini_salt").digest("hex");
}

async function main() {
  console.log("Seeding database...");

  // Zones
  const zones = await db.insert(zonesTable).values([
    { zoneName: "Gulshan", areaCluster: "Gulshan-Banani", serviceableFlag: true, densityPriorityRank: 1, activeFlag: true },
    { zoneName: "Banani", areaCluster: "Gulshan-Banani", serviceableFlag: true, densityPriorityRank: 2, activeFlag: true },
    { zoneName: "Dhanmondi", areaCluster: "Dhanmondi-Lalmatia", serviceableFlag: true, densityPriorityRank: 3, activeFlag: true },
    { zoneName: "Mirpur", areaCluster: "Mirpur-Pallabi", serviceableFlag: true, densityPriorityRank: 5, activeFlag: true },
    { zoneName: "Uttara", areaCluster: "Uttara-Turag", serviceableFlag: true, densityPriorityRank: 4, activeFlag: true },
    { zoneName: "Motijheel", areaCluster: "Motijheel-Paltan", serviceableFlag: true, densityPriorityRank: 6, activeFlag: true },
    { zoneName: "Wari", areaCluster: "Old Dhaka", serviceableFlag: false, densityPriorityRank: 10, activeFlag: true },
  ]).onConflictDoNothing().returning();
  console.log(`Inserted ${zones.length} zones`);

  // Buyers
  const buyers = await db.insert(buyersTable).values([
    {
      buyerCode: "BYR-00001",
      businessName: "The Spice Route",
      segmentType: "restaurant",
      zoneId: 1,
      outletName: "The Spice Route - Gulshan",
      outletAddress: "Road 54, Gulshan-2, Dhaka",
      primaryContactName: "Mahmud Rahman",
      primaryContactPhone: "+8801711000001",
      whatsappNumber: "+8801711000001",
      onboardingStatus: "activated",
      activeFlag: true,
    },
    {
      buyerCode: "BYR-00002",
      businessName: "Dhaka Kitchen Hub",
      segmentType: "ghost_kitchen",
      zoneId: 2,
      outletName: "Dhaka Kitchen Hub Central",
      outletAddress: "Kamal Ataturk Avenue, Banani, Dhaka",
      primaryContactName: "Farida Akter",
      primaryContactPhone: "+8801711000002",
      onboardingStatus: "activated",
      activeFlag: true,
    },
    {
      buyerCode: "BYR-00003",
      businessName: "Rooftop Brasserie",
      segmentType: "cafe",
      zoneId: 1,
      outletName: "Rooftop Brasserie Gulshan",
      outletAddress: "House 35, Road 48, Gulshan-1",
      primaryContactName: "Tanvir Islam",
      primaryContactPhone: "+8801711000003",
      onboardingStatus: "screened",
      activeFlag: true,
    },
    {
      businessName: "Mirpur Biriyani House",
      segmentType: "restaurant",
      zoneId: 4,
      primaryContactName: "Karim Sheikh",
      primaryContactPhone: "+8801711000004",
      onboardingStatus: "prospect",
      activeFlag: true,
    },
    {
      buyerCode: "BYR-00005",
      businessName: "Sky Lounge Uttara",
      segmentType: "hotel",
      zoneId: 5,
      outletName: "Sky Lounge Hotel",
      outletAddress: "Sector 7, Uttara, Dhaka",
      primaryContactName: "Nasrin Sultana",
      primaryContactPhone: "+8801711000005",
      onboardingStatus: "activated",
      activeFlag: true,
    },
  ]).onConflictDoNothing().returning();
  console.log(`Inserted ${buyers.length} buyers`);

  // Suppliers
  const suppliers = await db.insert(suppliersTable).values([
    {
      supplierCode: "SUP-00001",
      supplierName: "AgroFresh Supplies",
      supplierType: "fresh_produce",
      zoneId: 3,
      primaryContactName: "Abul Kalam",
      primaryContactPhone: "+8801811000001",
      whatsappNumber: "+8801811000001",
      onboardingStatus: "activated",
      contractStatus: "active",
      reliabilityScore: "88.5",
      qualityScore: "91.0",
      responseScore: "85.0",
      routingTier: "tier_1",
      activeFlag: true,
    },
    {
      supplierCode: "SUP-00002",
      supplierName: "Bengal Dry Goods Co.",
      supplierType: "dry_goods",
      zoneId: 6,
      primaryContactName: "Shahidul Alam",
      primaryContactPhone: "+8801811000002",
      onboardingStatus: "activated",
      contractStatus: "active",
      reliabilityScore: "79.0",
      qualityScore: "83.5",
      responseScore: "90.0",
      routingTier: "tier_2",
      activeFlag: true,
    },
    {
      supplierCode: "SUP-00003",
      supplierName: "Dhaka Poultry Farm",
      supplierType: "poultry",
      zoneId: 4,
      primaryContactName: "Rasheda Begum",
      primaryContactPhone: "+8801811000003",
      onboardingStatus: "activated",
      contractStatus: "active",
      reliabilityScore: "92.0",
      qualityScore: "89.0",
      responseScore: "78.0",
      routingTier: "tier_1",
      activeFlag: true,
    },
    {
      supplierName: "Coastal Seafood Ltd.",
      supplierType: "seafood",
      zoneId: 6,
      primaryContactName: "Jafar Uddin",
      primaryContactPhone: "+8801811000004",
      onboardingStatus: "screened",
      contractStatus: "draft",
      activeFlag: true,
    },
    {
      supplierCode: "SUP-00005",
      supplierName: "Green Valley Dairy",
      supplierType: "dairy",
      zoneId: 5,
      primaryContactName: "Liton Das",
      primaryContactPhone: "+8801811000005",
      onboardingStatus: "activated",
      contractStatus: "active",
      reliabilityScore: "86.5",
      qualityScore: "88.0",
      responseScore: "92.0",
      routingTier: "tier_2",
      activeFlag: true,
    },
  ]).onConflictDoNothing().returning();
  console.log(`Inserted ${suppliers.length} suppliers`);

  // Users
  const users = await db.insert(usersTable).values([
    {
      fullName: "Admin User",
      roleName: "admin",
      email: "admin@komekini.com",
      password: hashPassword("Admin@2026!"),
      emailVerified: true,
      activeFlag: true,
    },
    {
      fullName: "Mahmud Rahman",
      roleName: "buyer",
      email: "thespiceroute@buyer.test",
      password: hashPassword("Buyer@2026!"),
      emailVerified: true,
      buyerId: 1,
      activeFlag: true,
    },
    {
      fullName: "Abul Kalam",
      roleName: "supplier",
      email: "agrofreshsupplies@supplier.test",
      password: hashPassword("Supplier@2026!"),
      emailVerified: true,
      supplierId: 1,
      activeFlag: true,
    },
    {
      fullName: "Ops Manager",
      roleName: "ops",
      email: "ops@komekini.com",
      password: hashPassword("Ops@2026!"),
      emailVerified: true,
      activeFlag: true,
    },
    {
      fullName: "Finance Lead",
      roleName: "finance",
      email: "finance@komekini.com",
      password: hashPassword("Finance@2026!"),
      emailVerified: true,
      activeFlag: true,
    },
  ]).onConflictDoNothing().returning();
  console.log(`Inserted ${users.length} users`);

  // SKU Items
  const skuItems = await db.insert(skuItemDefinitionsTable).values([
    { canonicalItemName: "Broiler Chicken (whole)", category: "Poultry", defaultUnit: "kg", perishabilityFlag: true, activeFlag: true },
    { canonicalItemName: "Chicken Breast (boneless)", category: "Poultry", defaultUnit: "kg", perishabilityFlag: true, activeFlag: true },
    { canonicalItemName: "Eggs (medium)", category: "Poultry", defaultUnit: "dozen", perishabilityFlag: false, activeFlag: true },
    { canonicalItemName: "Basmati Rice (5kg bag)", category: "Dry Goods", defaultUnit: "bag", defaultPackSize: "5kg", activeFlag: true },
    { canonicalItemName: "Mustard Oil (1L)", category: "Oils & Fats", defaultUnit: "bottle", defaultPackSize: "1L", activeFlag: true },
    { canonicalItemName: "Red Lentil (masoor dal)", category: "Dry Goods", defaultUnit: "kg", activeFlag: true },
    { canonicalItemName: "Tomatoes (local)", category: "Vegetables", defaultUnit: "kg", perishabilityFlag: true, activeFlag: true },
    { canonicalItemName: "Onions (large)", category: "Vegetables", defaultUnit: "kg", activeFlag: true },
    { canonicalItemName: "Garlic (bulb)", category: "Vegetables", defaultUnit: "kg", activeFlag: true },
    { canonicalItemName: "Ginger (fresh)", category: "Vegetables", defaultUnit: "kg", perishabilityFlag: true, activeFlag: true },
    { canonicalItemName: "Hilsa Fish (whole)", category: "Seafood", defaultUnit: "kg", perishabilityFlag: true, activeFlag: true },
    { canonicalItemName: "Prawn (tiger)", category: "Seafood", defaultUnit: "kg", perishabilityFlag: true, activeFlag: true },
    { canonicalItemName: "Full Cream Milk (1L)", category: "Dairy", defaultUnit: "litre", perishabilityFlag: true, activeFlag: true },
    { canonicalItemName: "Fresh Butter (unsalted)", category: "Dairy", defaultUnit: "kg", perishabilityFlag: true, activeFlag: true },
    { canonicalItemName: "Wheat Flour (maida)", category: "Dry Goods", defaultUnit: "kg", activeFlag: true },
    { canonicalItemName: "Sugar (white)", category: "Dry Goods", defaultUnit: "kg", activeFlag: true },
    { canonicalItemName: "Salt (refined)", category: "Dry Goods", defaultUnit: "kg", activeFlag: true },
    { canonicalItemName: "Turmeric Powder", category: "Spices", defaultUnit: "kg", activeFlag: true },
    { canonicalItemName: "Red Chilli Powder", category: "Spices", defaultUnit: "kg", activeFlag: true },
    { canonicalItemName: "Cumin Seeds", category: "Spices", defaultUnit: "kg", activeFlag: true },
  ]).onConflictDoNothing().returning();
  console.log(`Inserted ${skuItems.length} SKU items`);

  // RFQ + Orders (sample data)
  const rfq1 = await db.insert(rfqsTable).values({
    buyerId: 1,
    rfqClass: "standard",
    quoteDeadlineAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    requestedDeliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    routingStatus: "quotes_open",
    awardStatus: "not_ready",
    buyerApprovalRequiredFlag: true,
  }).onConflictDoNothing().returning();

  if (rfq1.length > 0) {
    const rfqId = rfq1[0].rfqId;

    await db.insert(rfqLinesTable).values([
      { rfqId, lineNo: 1, itemDescription: "Broiler Chicken (whole)", category: "Poultry", unit: "kg", quantityRequested: "50" },
      { rfqId, lineNo: 2, itemDescription: "Eggs (medium)", category: "Poultry", unit: "dozen", quantityRequested: "30" },
      { rfqId, lineNo: 3, itemDescription: "Tomatoes (local)", category: "Vegetables", unit: "kg", quantityRequested: "20" },
    ]).onConflictDoNothing();

    await db.insert(rfqInvitationsTable).values([
      { rfqId, supplierId: 1, invitationStatus: "sent", responseDeadlineAt: new Date(Date.now() + 24 * 60 * 60 * 1000) },
      { rfqId, supplierId: 3, invitationStatus: "responded", responseDeadlineAt: new Date(Date.now() + 24 * 60 * 60 * 1000) },
    ]).onConflictDoNothing();

    // Quote from supplier 3 (Dhaka Poultry Farm)
    const quote1 = await db.insert(quotesTable).values({
      rfqId,
      supplierId: 3,
      invitationId: null,
      normalizationStatus: "done",
      evaluationStatus: "accepted",
      overallNotes: "Best price guaranteed, next-day delivery available",
    }).onConflictDoNothing().returning();

    if (quote1.length > 0) {
      await db.insert(quoteLinesTable).values([
        { quoteId: quote1[0].quoteId, rfqLineId: 1, supplierItemDescription: "Farm fresh broiler", quotedQuantity: "50", unitPrice: "220", totalPrice: "11000", availabilityStatus: "available" },
        { quoteId: quote1[0].quoteId, rfqLineId: 2, supplierItemDescription: "White eggs medium", quotedQuantity: "30", unitPrice: "140", totalPrice: "4200", availabilityStatus: "available" },
        { quoteId: quote1[0].quoteId, rfqLineId: 3, supplierItemDescription: "Tomatoes local farm", quotedQuantity: "20", unitPrice: "80", totalPrice: "1600", availabilityStatus: "available" },
      ]).onConflictDoNothing();
    }
  }

  // Sample Orders
  const orderData = [
    { orderRef: "ORD-2026-001", buyerId: 1, selectedSupplierId: 3, topLevelState: "completed", currentQueue: "closed", urgencyClass: "standard", orderTotal: "16800", requestedDeliveryDate: "2026-04-01" },
    { orderRef: "ORD-2026-002", buyerId: 2, selectedSupplierId: 1, topLevelState: "dispatched", currentQueue: "fulfillment_ops", urgencyClass: "urgent", orderTotal: "24500", requestedDeliveryDate: "2026-04-05" },
    { orderRef: "ORD-2026-003", buyerId: 1, selectedSupplierId: null, topLevelState: "rfq_created", currentQueue: "ops_inbox", urgencyClass: "standard", orderTotal: null, requestedDeliveryDate: "2026-04-07" },
    { orderRef: "ORD-2026-004", buyerId: 5, selectedSupplierId: 5, topLevelState: "payment_pending", currentQueue: "finance_queue", urgencyClass: "standard", orderTotal: "8900", requestedDeliveryDate: "2026-04-06" },
    { orderRef: "ORD-2026-005", buyerId: 2, selectedSupplierId: 2, topLevelState: "buyer_quote_sent", currentQueue: "buyer_approval_pending", urgencyClass: "standard", orderTotal: "13200", requestedDeliveryDate: "2026-04-08" },
    { orderRef: "ORD-2026-006", buyerId: 1, selectedSupplierId: 1, topLevelState: "fulfillment_in_progress", currentQueue: "fulfillment_ops", urgencyClass: "urgent", orderTotal: "31000", requestedDeliveryDate: "2026-04-05" },
    { orderRef: "ORD-2026-007", buyerId: 5, selectedSupplierId: 3, topLevelState: "delivered", currentQueue: "pod_pending", urgencyClass: "standard", orderTotal: "9600", requestedDeliveryDate: "2026-04-04" },
    { orderRef: "ORD-2026-008", buyerId: 2, selectedSupplierId: null, topLevelState: "request_received", currentQueue: "ops_inbox", urgencyClass: "urgent", orderTotal: null, requestedDeliveryDate: "2026-04-05" },
  ];

  const orders = await db.insert(ordersTable).values(orderData).onConflictDoNothing().returning();
  console.log(`Inserted ${orders.length} orders`);

  console.log("Seed complete.");
  process.exit(0);
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});

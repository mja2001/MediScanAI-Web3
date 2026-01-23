import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table - supports both traditional and wallet-based auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  walletAddress: text("wallet_address").unique(),
  email: text("email"),
  role: text("role").notNull().default("patient"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Medical Records - stored with IPFS hash for decentralized storage
export const medicalRecords = pgTable("medical_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  recordType: text("record_type").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  ipfsHash: text("ipfs_hash"),
  encryptionKey: text("encryption_key"),
  blockchainTxHash: text("blockchain_tx_hash"),
  isEncrypted: boolean("is_encrypted").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Medical Scans - AI analyzed medical images
export const medicalScans = pgTable("medical_scans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  recordId: varchar("record_id").references(() => medicalRecords.id),
  scanType: text("scan_type").notNull(),
  imageIpfsHash: text("image_ipfs_hash"),
  aiDiagnosis: text("ai_diagnosis"),
  confidenceScore: decimal("confidence_score", { precision: 5, scale: 2 }),
  findings: jsonb("findings"),
  heatmapIpfsHash: text("heatmap_ipfs_hash"),
  status: text("status").notNull().default("pending"),
  nftTokenId: text("nft_token_id"),
  nftContractAddress: text("nft_contract_address"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Payments - Crypto payment transactions
export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  scanId: varchar("scan_id").references(() => medicalScans.id),
  amount: decimal("amount", { precision: 18, scale: 8 }).notNull(),
  currency: text("currency").notNull().default("ETH"),
  txHash: text("tx_hash"),
  fromAddress: text("from_address"),
  toAddress: text("to_address"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Access Logs - Blockchain-verified access control
export const accessLogs = pgTable("access_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  recordId: varchar("record_id").notNull().references(() => medicalRecords.id),
  grantedBy: varchar("granted_by").notNull().references(() => users.id),
  grantedTo: varchar("granted_to").notNull(),
  accessType: text("access_type").notNull(),
  expiresAt: timestamp("expires_at"),
  txHash: text("tx_hash"),
  isRevoked: boolean("is_revoked").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Access Permissions - Current active permissions
export const accessPermissions = pgTable("access_permissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  recordId: varchar("record_id").notNull().references(() => medicalRecords.id),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  grantedToAddress: text("granted_to_address").notNull(),
  grantedToName: text("granted_to_name"),
  permissionLevel: text("permission_level").notNull().default("view"),
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  medicalRecords: many(medicalRecords),
  medicalScans: many(medicalScans),
  payments: many(payments),
  accessLogsGranted: many(accessLogs),
}));

export const medicalRecordsRelations = relations(medicalRecords, ({ one, many }) => ({
  user: one(users, {
    fields: [medicalRecords.userId],
    references: [users.id],
  }),
  scans: many(medicalScans),
  accessLogs: many(accessLogs),
  permissions: many(accessPermissions),
}));

export const medicalScansRelations = relations(medicalScans, ({ one, many }) => ({
  user: one(users, {
    fields: [medicalScans.userId],
    references: [users.id],
  }),
  record: one(medicalRecords, {
    fields: [medicalScans.recordId],
    references: [medicalRecords.id],
  }),
  payments: many(payments),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  user: one(users, {
    fields: [payments.userId],
    references: [users.id],
  }),
  scan: one(medicalScans, {
    fields: [payments.scanId],
    references: [medicalScans.id],
  }),
}));

export const accessLogsRelations = relations(accessLogs, ({ one }) => ({
  record: one(medicalRecords, {
    fields: [accessLogs.recordId],
    references: [medicalRecords.id],
  }),
  granter: one(users, {
    fields: [accessLogs.grantedBy],
    references: [users.id],
  }),
}));

export const accessPermissionsRelations = relations(accessPermissions, ({ one }) => ({
  record: one(medicalRecords, {
    fields: [accessPermissions.recordId],
    references: [medicalRecords.id],
  }),
  owner: one(users, {
    fields: [accessPermissions.ownerId],
    references: [users.id],
  }),
}));

// Insert Schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  walletAddress: true,
  email: true,
  role: true,
});

export const insertMedicalRecordSchema = createInsertSchema(medicalRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMedicalScanSchema = createInsertSchema(medicalScans).omit({
  id: true,
  createdAt: true,
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
});

export const insertAccessLogSchema = createInsertSchema(accessLogs).omit({
  id: true,
  createdAt: true,
});

export const insertAccessPermissionSchema = createInsertSchema(accessPermissions).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertMedicalRecord = z.infer<typeof insertMedicalRecordSchema>;
export type MedicalRecord = typeof medicalRecords.$inferSelect;

export type InsertMedicalScan = z.infer<typeof insertMedicalScanSchema>;
export type MedicalScan = typeof medicalScans.$inferSelect;

export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;

export type InsertAccessLog = z.infer<typeof insertAccessLogSchema>;
export type AccessLog = typeof accessLogs.$inferSelect;

export type InsertAccessPermission = z.infer<typeof insertAccessPermissionSchema>;
export type AccessPermission = typeof accessPermissions.$inferSelect;

import {
  users, type User, type InsertUser,
  medicalRecords, type MedicalRecord, type InsertMedicalRecord,
  medicalScans, type MedicalScan, type InsertMedicalScan,
  payments, type Payment, type InsertPayment,
  accessLogs, type AccessLog, type InsertAccessLog,
  accessPermissions, type AccessPermission, type InsertAccessPermission,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByWallet(walletAddress: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Medical Records
  getMedicalRecord(id: string): Promise<MedicalRecord | undefined>;
  getMedicalRecordsByUser(userId: string): Promise<MedicalRecord[]>;
  createMedicalRecord(record: InsertMedicalRecord): Promise<MedicalRecord>;
  updateMedicalRecord(id: string, updates: Partial<InsertMedicalRecord>): Promise<MedicalRecord | undefined>;

  // Medical Scans
  getMedicalScan(id: string): Promise<MedicalScan | undefined>;
  getMedicalScansByUser(userId: string): Promise<MedicalScan[]>;
  createMedicalScan(scan: InsertMedicalScan): Promise<MedicalScan>;
  updateMedicalScan(id: string, updates: Partial<InsertMedicalScan>): Promise<MedicalScan | undefined>;

  // Payments
  getPayment(id: string): Promise<Payment | undefined>;
  getPaymentsByUser(userId: string): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, updates: Partial<InsertPayment>): Promise<Payment | undefined>;

  // Access Logs
  getAccessLog(id: string): Promise<AccessLog | undefined>;
  getAccessLogsByRecord(recordId: string): Promise<AccessLog[]>;
  createAccessLog(log: InsertAccessLog): Promise<AccessLog>;

  // Access Permissions
  getAccessPermission(id: string): Promise<AccessPermission | undefined>;
  getAccessPermissionsByOwner(ownerId: string): Promise<AccessPermission[]>;
  getAccessPermissionsByRecord(recordId: string): Promise<AccessPermission[]>;
  createAccessPermission(permission: InsertAccessPermission): Promise<AccessPermission>;
  updateAccessPermission(id: string, updates: Partial<InsertAccessPermission>): Promise<AccessPermission | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByWallet(walletAddress: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.walletAddress, walletAddress));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Medical Records
  async getMedicalRecord(id: string): Promise<MedicalRecord | undefined> {
    const [record] = await db.select().from(medicalRecords).where(eq(medicalRecords.id, id));
    return record || undefined;
  }

  async getMedicalRecordsByUser(userId: string): Promise<MedicalRecord[]> {
    return db.select().from(medicalRecords)
      .where(eq(medicalRecords.userId, userId))
      .orderBy(desc(medicalRecords.createdAt));
  }

  async createMedicalRecord(record: InsertMedicalRecord): Promise<MedicalRecord> {
    const [created] = await db.insert(medicalRecords).values(record).returning();
    return created;
  }

  async updateMedicalRecord(id: string, updates: Partial<InsertMedicalRecord>): Promise<MedicalRecord | undefined> {
    const [updated] = await db.update(medicalRecords)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(medicalRecords.id, id))
      .returning();
    return updated || undefined;
  }

  // Medical Scans
  async getMedicalScan(id: string): Promise<MedicalScan | undefined> {
    const [scan] = await db.select().from(medicalScans).where(eq(medicalScans.id, id));
    return scan || undefined;
  }

  async getMedicalScansByUser(userId: string): Promise<MedicalScan[]> {
    return db.select().from(medicalScans)
      .where(eq(medicalScans.userId, userId))
      .orderBy(desc(medicalScans.createdAt));
  }

  async createMedicalScan(scan: InsertMedicalScan): Promise<MedicalScan> {
    const [created] = await db.insert(medicalScans).values(scan).returning();
    return created;
  }

  async updateMedicalScan(id: string, updates: Partial<InsertMedicalScan>): Promise<MedicalScan | undefined> {
    const [updated] = await db.update(medicalScans)
      .set(updates)
      .where(eq(medicalScans.id, id))
      .returning();
    return updated || undefined;
  }

  // Payments
  async getPayment(id: string): Promise<Payment | undefined> {
    const [payment] = await db.select().from(payments).where(eq(payments.id, id));
    return payment || undefined;
  }

  async getPaymentsByUser(userId: string): Promise<Payment[]> {
    return db.select().from(payments)
      .where(eq(payments.userId, userId))
      .orderBy(desc(payments.createdAt));
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [created] = await db.insert(payments).values(payment).returning();
    return created;
  }

  async updatePayment(id: string, updates: Partial<InsertPayment>): Promise<Payment | undefined> {
    const [updated] = await db.update(payments)
      .set(updates)
      .where(eq(payments.id, id))
      .returning();
    return updated || undefined;
  }

  // Access Logs
  async getAccessLog(id: string): Promise<AccessLog | undefined> {
    const [log] = await db.select().from(accessLogs).where(eq(accessLogs.id, id));
    return log || undefined;
  }

  async getAccessLogsByRecord(recordId: string): Promise<AccessLog[]> {
    return db.select().from(accessLogs)
      .where(eq(accessLogs.recordId, recordId))
      .orderBy(desc(accessLogs.createdAt));
  }

  async createAccessLog(log: InsertAccessLog): Promise<AccessLog> {
    const [created] = await db.insert(accessLogs).values(log).returning();
    return created;
  }

  // Access Permissions
  async getAccessPermission(id: string): Promise<AccessPermission | undefined> {
    const [permission] = await db.select().from(accessPermissions).where(eq(accessPermissions.id, id));
    return permission || undefined;
  }

  async getAccessPermissionsByOwner(ownerId: string): Promise<AccessPermission[]> {
    return db.select().from(accessPermissions)
      .where(eq(accessPermissions.ownerId, ownerId))
      .orderBy(desc(accessPermissions.createdAt));
  }

  async getAccessPermissionsByRecord(recordId: string): Promise<AccessPermission[]> {
    return db.select().from(accessPermissions)
      .where(eq(accessPermissions.recordId, recordId))
      .orderBy(desc(accessPermissions.createdAt));
  }

  async createAccessPermission(permission: InsertAccessPermission): Promise<AccessPermission> {
    const [created] = await db.insert(accessPermissions).values(permission).returning();
    return created;
  }

  async updateAccessPermission(id: string, updates: Partial<InsertAccessPermission>): Promise<AccessPermission | undefined> {
    const [updated] = await db.update(accessPermissions)
      .set(updates)
      .where(eq(accessPermissions.id, id))
      .returning();
    return updated || undefined;
  }
}

export const storage = new DatabaseStorage();

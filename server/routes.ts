import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import {
  insertMedicalRecordSchema,
  insertMedicalScanSchema,
  insertPaymentSchema,
  insertAccessLogSchema,
  insertAccessPermissionSchema,
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ============ Medical Scans ============
  
  // Get all scans for a user (by wallet address in query)
  app.get("/api/scans", async (req, res) => {
    try {
      const walletAddress = req.query.walletAddress as string;
      if (!walletAddress) {
        return res.json([]);
      }
      // Look up user by wallet address
      const user = await storage.getUserByWallet(walletAddress.toLowerCase());
      if (!user) {
        return res.json([]);
      }
      const scans = await storage.getMedicalScansByUser(user.id);
      res.json(scans);
    } catch (error) {
      console.error("Error fetching scans:", error);
      res.status(500).json({ error: "Failed to fetch scans" });
    }
  });

  // Get single scan
  app.get("/api/scans/:id", async (req, res) => {
    try {
      const scan = await storage.getMedicalScan(req.params.id);
      if (!scan) {
        return res.status(404).json({ error: "Scan not found" });
      }
      res.json(scan);
    } catch (error) {
      console.error("Error fetching scan:", error);
      res.status(500).json({ error: "Failed to fetch scan" });
    }
  });

  // Create scan
  app.post("/api/scans", async (req, res) => {
    try {
      const validated = insertMedicalScanSchema.parse(req.body);
      const scan = await storage.createMedicalScan(validated);
      
      // Also create a medical record for this scan
      await storage.createMedicalRecord({
        userId: validated.userId,
        recordType: validated.scanType,
        title: `${validated.scanType} Analysis`,
        description: validated.aiDiagnosis || "AI analysis completed",
        ipfsHash: validated.imageIpfsHash || undefined,
        isEncrypted: true,
      });
      
      res.status(201).json(scan);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      console.error("Error creating scan:", error);
      res.status(500).json({ error: "Failed to create scan" });
    }
  });

  // Update scan
  app.patch("/api/scans/:id", async (req, res) => {
    try {
      const scan = await storage.updateMedicalScan(req.params.id, req.body);
      if (!scan) {
        return res.status(404).json({ error: "Scan not found" });
      }
      res.json(scan);
    } catch (error) {
      console.error("Error updating scan:", error);
      res.status(500).json({ error: "Failed to update scan" });
    }
  });

  // ============ Medical Records ============
  
  // Get all records for a user
  app.get("/api/records", async (req, res) => {
    try {
      const walletAddress = req.query.walletAddress as string;
      if (!walletAddress) {
        return res.json([]);
      }
      // Look up user by wallet address
      const user = await storage.getUserByWallet(walletAddress.toLowerCase());
      if (!user) {
        return res.json([]);
      }
      const records = await storage.getMedicalRecordsByUser(user.id);
      res.json(records);
    } catch (error) {
      console.error("Error fetching records:", error);
      res.status(500).json({ error: "Failed to fetch records" });
    }
  });

  // Get single record
  app.get("/api/records/:id", async (req, res) => {
    try {
      const record = await storage.getMedicalRecord(req.params.id);
      if (!record) {
        return res.status(404).json({ error: "Record not found" });
      }
      res.json(record);
    } catch (error) {
      console.error("Error fetching record:", error);
      res.status(500).json({ error: "Failed to fetch record" });
    }
  });

  // Create record
  app.post("/api/records", async (req, res) => {
    try {
      const validated = insertMedicalRecordSchema.parse(req.body);
      const record = await storage.createMedicalRecord(validated);
      res.status(201).json(record);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      console.error("Error creating record:", error);
      res.status(500).json({ error: "Failed to create record" });
    }
  });

  // Update record
  app.patch("/api/records/:id", async (req, res) => {
    try {
      const record = await storage.updateMedicalRecord(req.params.id, req.body);
      if (!record) {
        return res.status(404).json({ error: "Record not found" });
      }
      res.json(record);
    } catch (error) {
      console.error("Error updating record:", error);
      res.status(500).json({ error: "Failed to update record" });
    }
  });

  // ============ Payments ============
  
  // Get all payments for a user
  app.get("/api/payments", async (req, res) => {
    try {
      const walletAddress = req.query.walletAddress as string;
      if (!walletAddress) {
        return res.json([]);
      }
      // Look up user by wallet address
      const user = await storage.getUserByWallet(walletAddress.toLowerCase());
      if (!user) {
        return res.json([]);
      }
      const payments = await storage.getPaymentsByUser(user.id);
      res.json(payments);
    } catch (error) {
      console.error("Error fetching payments:", error);
      res.status(500).json({ error: "Failed to fetch payments" });
    }
  });

  // Get single payment
  app.get("/api/payments/:id", async (req, res) => {
    try {
      const payment = await storage.getPayment(req.params.id);
      if (!payment) {
        return res.status(404).json({ error: "Payment not found" });
      }
      res.json(payment);
    } catch (error) {
      console.error("Error fetching payment:", error);
      res.status(500).json({ error: "Failed to fetch payment" });
    }
  });

  // Create payment
  app.post("/api/payments", async (req, res) => {
    try {
      const validated = insertPaymentSchema.parse(req.body);
      const payment = await storage.createPayment(validated);
      res.status(201).json(payment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      console.error("Error creating payment:", error);
      res.status(500).json({ error: "Failed to create payment" });
    }
  });

  // Update payment
  app.patch("/api/payments/:id", async (req, res) => {
    try {
      const payment = await storage.updatePayment(req.params.id, req.body);
      if (!payment) {
        return res.status(404).json({ error: "Payment not found" });
      }
      res.json(payment);
    } catch (error) {
      console.error("Error updating payment:", error);
      res.status(500).json({ error: "Failed to update payment" });
    }
  });

  // ============ Access Permissions ============
  
  // Get all permissions for an owner
  app.get("/api/permissions", async (req, res) => {
    try {
      const walletAddress = req.query.walletAddress as string;
      if (!walletAddress) {
        return res.json([]);
      }
      // Look up user by wallet address
      const user = await storage.getUserByWallet(walletAddress.toLowerCase());
      if (!user) {
        return res.json([]);
      }
      const permissions = await storage.getAccessPermissionsByOwner(user.id);
      res.json(permissions);
    } catch (error) {
      console.error("Error fetching permissions:", error);
      res.status(500).json({ error: "Failed to fetch permissions" });
    }
  });

  // Get permissions for a specific record
  app.get("/api/records/:recordId/permissions", async (req, res) => {
    try {
      const permissions = await storage.getAccessPermissionsByRecord(req.params.recordId);
      res.json(permissions);
    } catch (error) {
      console.error("Error fetching permissions:", error);
      res.status(500).json({ error: "Failed to fetch permissions" });
    }
  });

  // Create permission
  app.post("/api/permissions", async (req, res) => {
    try {
      const validated = insertAccessPermissionSchema.parse(req.body);
      const permission = await storage.createAccessPermission(validated);
      
      // Also create an access log
      await storage.createAccessLog({
        recordId: validated.recordId,
        grantedBy: validated.ownerId,
        grantedTo: validated.grantedToAddress,
        accessType: validated.permissionLevel || "view",
      });
      
      res.status(201).json(permission);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      console.error("Error creating permission:", error);
      res.status(500).json({ error: "Failed to create permission" });
    }
  });

  // Update permission (e.g., revoke)
  app.patch("/api/permissions/:id", async (req, res) => {
    try {
      const permission = await storage.updateAccessPermission(req.params.id, req.body);
      if (!permission) {
        return res.status(404).json({ error: "Permission not found" });
      }
      res.json(permission);
    } catch (error) {
      console.error("Error updating permission:", error);
      res.status(500).json({ error: "Failed to update permission" });
    }
  });

  // ============ Access Logs ============
  
  // Get access logs for a record
  app.get("/api/records/:recordId/logs", async (req, res) => {
    try {
      const logs = await storage.getAccessLogsByRecord(req.params.recordId);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching access logs:", error);
      res.status(500).json({ error: "Failed to fetch access logs" });
    }
  });

  // Create access log
  app.post("/api/logs", async (req, res) => {
    try {
      const validated = insertAccessLogSchema.parse(req.body);
      const log = await storage.createAccessLog(validated);
      res.status(201).json(log);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      console.error("Error creating access log:", error);
      res.status(500).json({ error: "Failed to create access log" });
    }
  });

  // ============ Users ============
  
  // Get user by wallet address
  app.get("/api/users/wallet/:address", async (req, res) => {
    try {
      const user = await storage.getUserByWallet(req.params.address);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  // Create or get user by wallet
  app.post("/api/users/wallet", async (req, res) => {
    try {
      const { walletAddress } = req.body;
      if (!walletAddress) {
        return res.status(400).json({ error: "Wallet address required" });
      }

      // Check if user exists
      let user = await storage.getUserByWallet(walletAddress);
      if (!user) {
        // Create new user
        user = await storage.createUser({
          username: walletAddress.toLowerCase(),
          password: "web3-auth",
          walletAddress: walletAddress.toLowerCase(),
          role: "patient",
        });
      }
      res.json(user);
    } catch (error) {
      console.error("Error creating/fetching user:", error);
      res.status(500).json({ error: "Failed to process user" });
    }
  });

  return httpServer;
}

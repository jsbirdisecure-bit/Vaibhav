import { Router } from "express";
import { getDatabase, saveDatabase } from "../db.js";
import { logger } from "../utils/logger.js";
import { generateBatchNumber, generateSerialNumbers, generateVerificationToken } from "../utils/tokenGenerator.js";
import { ValidationError } from "../middleware/errorHandler.js";

const router = Router();

// POST /api/admin/batches - Create batch
router.post("/batches", async (req, res, next) => {
  try {
    const { quantity, product, description } = req.body;
    
    if (!quantity || quantity < 1 || quantity > 5000) {
      throw new ValidationError("Quantity must be between 1 and 5000");
    }
    
    const db = await getDatabase();
    const batchNumber = generateBatchNumber();
    const serials = generateSerialNumbers(batchNumber, quantity);
    
    const batch = {
      id: batchNumber,
      batchNumber,
      quantity,
      product: product || "Keifei Product",
      description: description || "",
      createdAt: new Date().toISOString(),
      status: "active",
      revoked: false,
      records: []
    };
    
    // Generate QR records
    for (const serial of serials) {
      const token = generateVerificationToken();
      const record = {
        token,
        serial,
        batch: batchNumber,
        product: product || "Keifei Product",
        createdAt: new Date().toISOString(),
        revoked: false,
        verificationCount: 0,
        firstVerifiedAt: null,
        lastVerifiedAt: null
      };
      db.data.qrRecords.push(record);
      batch.records.push(token);
    }
    
    db.data.batches.push(batch);
    await db.write();
    
    logger.info(`Batch created: ${batchNumber} with ${quantity} QRs`);
    
    res.status(201).json({
      success: true,
      batch: {
        id: batch.id,
        batchNumber,
        quantity,
        createdAt: batch.createdAt
      }
    });
    
  } catch (error) {
    logger.error("Batch creation error", error);
    next(error);
  }
});

// GET /api/admin/batches - List batches
router.get("/batches", async (req, res, next) => {
  try {
    const db = await getDatabase();
    const batches = db.data.batches.map(b => ({
      id: b.id,
      batchNumber: b.batchNumber,
      quantity: b.quantity,
      product: b.product,
      createdAt: b.createdAt,
      status: b.status,
      recordCount: b.records?.length || 0
    }));
    
    res.json({
      success: true,
      batches,
      total: batches.length
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/dashboard - Dashboard stats
router.get("/dashboard", async (req, res, next) => {
  try {
    const db = await getDatabase();
    
    const totalQRs = db.data.qrRecords.length;
    const verifiedQRs = db.data.qrRecords.filter(r => r.verificationCount > 0).length;
    const revokedQRs = db.data.qrRecords.filter(r => r.revoked).length;
    const totalVerifications = db.data.qrRecords.reduce((sum, r) => sum + (r.verificationCount || 0), 0);
    
    res.json({
      success: true,
      stats: {
        totalQRs,
        verifiedQRs,
        revokedQRs,
        totalVerifications,
        batchCount: db.data.batches.length,
        verificationRate: totalQRs > 0 ? (verifiedQRs / totalQRs * 100).toFixed(2) + "%" : "0%"
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;

import { Router } from "express";
import { getDatabase } from "../db.js";
import { logger } from "../utils/logger.js";

const router = Router();

// GET /api/verify/:token - Verify QR code
router.get("/:token", async (req, res, next) => {
  try {
    const { token } = req.params;
    const db = await getDatabase();
    
    logger.debug(`Verification request for token: ${token.substring(0, 8)}...`);
    
    // Find QR record
    const record = db.data.qrRecords.find(r => r.token === token);
    
    if (!record) {
      return res.status(404).json({
        state: "invalid",
        message: "QR code not found or invalid",
        timestamp: new Date().toISOString()
      });
    }
    
    // Check if revoked
    if (record.revoked) {
      return res.json({
        state: "revoked",
        message: "This product has been revoked",
        timestamp: new Date().toISOString()
      });
    }
    
    // Check if expired
    if (record.expiryDate && new Date(record.expiryDate) < new Date()) {
      return res.json({
        state: "expired",
        message: "This QR code has expired",
        timestamp: new Date().toISOString()
      });
    }
    
    // Update verification count
    record.verificationCount = (record.verificationCount || 0) + 1;
    record.lastVerifiedAt = new Date().toISOString();
    if (!record.firstVerifiedAt) {
      record.firstVerifiedAt = new Date().toISOString();
    }
    
    await db.write();
    
    logger.info(`Verification successful for ${record.serial} (${record.verificationCount}x)`);
    
    return res.json({
      state: "authenticated",
      message: "Product verified successfully",
      product: {
        serial: record.serial,
        batch: record.batch,
        product: record.product
      },
      verificationCount: record.verificationCount,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    logger.error("Verification error", error);
    next(error);
  }
});

export default router;

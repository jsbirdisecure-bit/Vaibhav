import { Router } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { getDatabase } from "../db.js";
import { logger } from "../utils/logger.js";
import { generateBatchNumber, generateSerialNumbers, generateVerificationToken } from "../utils/tokenGenerator.js";
import { AuthenticationError, ValidationError } from "../middleware/errorHandler.js";

const router = Router();

function sessionToken() { return crypto.randomBytes(32).toString("hex"); }

async function requireAdmin(req, res, next) {
  try {
    const token = req.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (!token) throw new AuthenticationError("Please sign in to continue");
    const db = await getDatabase();
    const session = db.data.sessions.find(s => s.token === token && new Date(s.expiresAt) > new Date());
    if (!session) throw new AuthenticationError("Your session has expired. Please sign in again.");
    req.adminSession = session;
    next();
  } catch (error) { next(error); }
}

router.post("/login", async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const db = await getDatabase();
    const admin = db.data.admins.find(a => a.username === username);
    if (!admin || !password || !(await bcrypt.compare(password, admin.passwordHash))) {
      throw new AuthenticationError("Invalid username or password");
    }
    const token = sessionToken();
    const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString();
    db.data.sessions = db.data.sessions.filter(s => new Date(s.expiresAt) > new Date());
    db.data.sessions.push({ token, adminId: admin.id, expiresAt, createdAt: new Date().toISOString() });
    await db.write();
    res.json({ success: true, token, expiresAt, username: admin.username });
  } catch (error) { next(error); }
});

router.post("/logout", requireAdmin, async (req, res, next) => {
  try {
    const db = await getDatabase();
    db.data.sessions = db.data.sessions.filter(s => s.token !== req.adminSession.token);
    await db.write();
    res.json({ success: true });
  } catch (error) { next(error); }
});

router.post("/change-password", requireAdmin, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (typeof newPassword !== "string" || newPassword.length < 4) throw new ValidationError("New password must be at least 4 characters");
    const db = await getDatabase();
    const admin = db.data.admins.find(a => a.id === req.adminSession.adminId);
    if (!admin || !(await bcrypt.compare(currentPassword || "", admin.passwordHash))) throw new AuthenticationError("Current password is incorrect");
    admin.passwordHash = await bcrypt.hash(newPassword, 12);
    admin.passwordChangedAt = new Date().toISOString();
    db.data.sessions = db.data.sessions.filter(s => s.adminId !== admin.id);
    await db.write();
    res.json({ success: true, message: "Password changed. Please sign in again." });
  } catch (error) { next(error); }
});

router.use(requireAdmin);

async function createBatch(req, res, next, forcedQuantity) {
  try {
    const { product, description } = req.body;
    const quantity = forcedQuantity ?? Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 5000) throw new ValidationError("Quantity must be between 1 and 5000");
    if (typeof product !== "string" || !product.trim()) throw new ValidationError("Product name is required");
    const db = await getDatabase();
    const batchNumber = generateBatchNumber();
    const batch = { id: batchNumber, batchNumber, quantity, product: product.trim(), description: description || "", createdAt: new Date().toISOString(), status: "active", revoked: false, records: [] };
    for (const serial of generateSerialNumbers(batchNumber, quantity)) {
      const token = generateVerificationToken();
      db.data.qrRecords.push({ token, serial, batch: batchNumber, product: batch.product, createdAt: new Date().toISOString(), revoked: false, verificationCount: 0, firstVerifiedAt: null, lastVerifiedAt: null });
      batch.records.push(token);
    }
    db.data.batches.push(batch);
    await db.write();
    logger.info(`Batch created: ${batchNumber} with ${quantity} QRs`);
    res.status(201).json({ success: true, batch: { id: batch.id, batchNumber, quantity, product: batch.product, createdAt: batch.createdAt } });
  } catch (error) { logger.error("Batch creation error", error); next(error); }
}

router.post("/batches", (req, res, next) => createBatch(req, res, next));
router.post("/products", (req, res, next) => createBatch(req, res, next, 1));

router.get("/batches", async (req, res, next) => {
  try {
    const db = await getDatabase();
    const batches = db.data.batches.map(b => ({ id: b.id, batchNumber: b.batchNumber, quantity: b.quantity, product: b.product, description: b.description || "", createdAt: b.createdAt, status: b.status, recordCount: b.records?.length || 0 }));
    res.json({ success: true, batches, total: batches.length });
  } catch (error) { next(error); }
});

router.get("/dashboard", async (req, res, next) => {
  try {
    const db = await getDatabase();
    const totalQRs = db.data.qrRecords.length;
    const verifiedQRs = db.data.qrRecords.filter(r => r.verificationCount > 0).length;
    const revokedQRs = db.data.qrRecords.filter(r => r.revoked).length;
    const totalVerifications = db.data.qrRecords.reduce((sum, r) => sum + (r.verificationCount || 0), 0);
    res.json({ success: true, stats: { totalQRs, verifiedQRs, revokedQRs, totalVerifications, batchCount: db.data.batches.length, verificationRate: totalQRs ? `${(verifiedQRs / totalQRs * 100).toFixed(2)}%` : "0%" } });
  } catch (error) { next(error); }
});

export default router;

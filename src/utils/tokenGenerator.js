import crypto from "crypto";
import { v4 as uuidv4 } from "uuid";

export function generateVerificationToken(length = 32) {
  return crypto.randomBytes(length).toString("hex");
}

export function generateBatchNumber() {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const random = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `KPR${year}${month}${day}${random}`;
}

export function generateSerialNumbers(batchNumber, quantity) {
  const serials = [];
  for (let i = 1; i <= quantity; i++) {
    serials.push(`KF-${batchNumber}-${String(i).padStart(5, "0")}`);
  }
  return serials;
}

export function generateAccessTokenId() {
  return uuidv4();
}

export function hashValue(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function generateSecureToken(length = 32) {
  return crypto.randomBytes(length).toString("hex");
}

export function validateTokenFormat(token) {
  return /^[a-f0-9]{32,64}$/.test(token);
}

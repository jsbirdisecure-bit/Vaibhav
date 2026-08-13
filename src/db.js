import { Low, JSONFile } from "lowdb";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import fs from "fs";
import bcrypt from "bcryptjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dbPath = process.env.DB_PATH || path.join(__dirname, "../data/db.json");
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const defaultData = { qrRecords: [], batches: [], admins: [], sessions: [], temporaryAccessTokens: [], verificationHistory: [], auditLog: [], settings: { lastBackup: null, totalVerifications: 0, systemInitialized: new Date().toISOString() } };
let db = null;

export async function getDatabase() {
  if (!db) {
    db = new Low(new JSONFile(dbPath));
    await db.read();
    db.data ||= structuredClone(defaultData);
    for (const key of ["qrRecords", "batches", "admins", "sessions", "temporaryAccessTokens", "verificationHistory", "auditLog"]) db.data[key] ||= [];
    db.data.settings ||= {};
    if (!db.data.admins.some(admin => admin.username === "admin")) {
      db.data.admins.push({ id: "admin", username: "admin", passwordHash: await bcrypt.hash("pass", 12), createdAt: new Date().toISOString(), passwordChangedAt: null });
    }
    await db.write();
  }
  return db;
}

export async function saveDatabase() { if (db) await db.write(); }

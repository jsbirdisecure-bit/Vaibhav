import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = process.env.DB_PATH || path.join(__dirname, "../data/db.json");
const dbDir = path.dirname(dbPath);

// Ensure data directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Default data structure
const defaultData = {
  qrRecords: [],
  batches: [],
  admins: [],
  sessions: [],
  temporaryAccessTokens: [],
  verificationHistory: [],
  auditLog: [],
  settings: {
    lastBackup: null,
    totalVerifications: 0,
    systemInitialized: new Date().toISOString()
  }
};

let db = null;

export async function getDatabase() {
  if (!db) {
    const adapter = new JSONFile(dbPath);
    db = new Low(adapter, defaultData);
    await db.read();
    
    // Ensure all required collections exist
    if (!db.data.qrRecords) db.data.qrRecords = [];
    if (!db.data.batches) db.data.batches = [];
    if (!db.data.admins) db.data.admins = [];
    if (!db.data.sessions) db.data.sessions = [];
    if (!db.data.temporaryAccessTokens) db.data.temporaryAccessTokens = [];
    if (!db.data.verificationHistory) db.data.verificationHistory = [];
    if (!db.data.auditLog) db.data.auditLog = [];
    if (!db.data.settings) db.data.settings = {};
    
    await db.write();
  }
  return db;
}

export async function saveDatabase() {
  if (db) {
    await db.write();
  }
}

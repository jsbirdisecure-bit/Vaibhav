const DEBUG = process.env.DEBUG === "true" || process.env.NODE_ENV === "development";

export const logger = {
  debug: (message, data = "") => {
    if (DEBUG) console.log(`[KEIFEI:DEBUG] ${message}`, data);
  },
  info: (message, data = "") => {
    console.log(`[KEIFEI:INFO] ${message}`, data);
  },
  warn: (message, data = "") => {
    console.warn(`[KEIFEI:WARN] ${message}`, data);
  },
  error: (message, data = "") => {
    console.error(`[KEIFEI:ERROR] ${message}`, data);
  }
};

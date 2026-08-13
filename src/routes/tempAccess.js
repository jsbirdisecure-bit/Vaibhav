import { Router } from "express";
import { getDatabase } from "../db.js";
import { logger } from "../utils/logger.js";
import { generateSecureToken } from "../utils/tokenGenerator.js";
import { ValidationError } from "../middleware/errorHandler.js";

const router = Router();

// POST /api/access/request - Generate temporary access token
router.post("/request", async (req, res, next) => {
  try {
    const expiryMinutes = parseInt(process.env.TEMP_ACCESS_DEFAULT_EXPIRY_MINUTES || "60");
    const token = generateSecureToken();
    const db = await getDatabase();
    
    const accessToken = {
      token,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + expiryMinutes * 60000).toISOString(),
      used: false,
      userAgent: req.get("user-agent")
    };
    
    db.data.temporaryAccessTokens.push(accessToken);
    await db.write();
    
    logger.info(`Temporary access token generated: ${token.substring(0, 8)}...`);
    
    res.json({
      success: true,
      token,
      expiresIn: `${expiryMinutes} minutes`,
      expiresAt: accessToken.expiresAt
    });
    
  } catch (error) {
    next(error);
  }
});

// GET /api/access/validate/:token - Validate temporary access token
router.get("/validate/:token", async (req, res, next) => {
  try {
    const { token } = req.params;
    const db = await getDatabase();
    
    const accessToken = db.data.temporaryAccessTokens.find(t => t.token === token);
    
    if (!accessToken) {
      throw new ValidationError("Invalid access token");
    }
    
    if (new Date(accessToken.expiresAt) < new Date()) {
      throw new ValidationError("Access token has expired");
    }
    
    res.json({
      success: true,
      valid: true,
      expiresAt: accessToken.expiresAt
    });
    
  } catch (error) {
    next(error);
  }
});

// GET /api/access/browser-info - Detect browser and platform
router.get("/browser-info", (req, res) => {
  const userAgent = req.get("user-agent") || "";
  
  let platform = "unknown";
  let browser = "unknown";
  let userscriptSupported = false;
  
  if (/android/i.test(userAgent)) {
    platform = "Android";
    userscriptSupported = true;
  } else if (/iphone|ipad/i.test(userAgent)) {
    platform = "iOS";
    userscriptSupported = false;
  } else if (/windows/i.test(userAgent)) {
    platform = "Windows";
    userscriptSupported = true;
  } else if (/mac/i.test(userAgent)) {
    platform = "macOS";
    userscriptSupported = true;
  } else if (/linux/i.test(userAgent)) {
    platform = "Linux";
    userscriptSupported = true;
  }
  
  if (/chrome/i.test(userAgent)) {
    browser = "Chrome";
  } else if (/firefox/i.test(userAgent)) {
    browser = "Firefox";
  } else if (/safari/i.test(userAgent)) {
    browser = "Safari";
  } else if (/edge/i.test(userAgent)) {
    browser = "Edge";
  }
  
  res.json({
    platform,
    browser,
    userscriptSupported,
    userAgent
  });
});

export default router;

import rateLimit from "express-rate-limit";

export function createRateLimiters() {
  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: "Too many requests, please try again later",
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => process.env.NODE_ENV === "test",
    keyGenerator: (req) => {
      // Use X-Forwarded-For if available (for proxied environments), otherwise use req.ip
      return req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress;
    }
  });

  const adminLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 50,
    message: "Too many admin requests, please try again later",
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => process.env.NODE_ENV === "test",
    keyGenerator: (req) => {
      return req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress;
    }
  });

  const verificationLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 200,
    message: "Too many verification requests",
    skip: (req) => process.env.NODE_ENV === "test",
    keyGenerator: (req) => {
      return req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress;
    }
  });

  return {
    general: generalLimiter,
    admin: adminLimiter,
    verification: verificationLimiter
  };
}

export function createCustomLimiter(windowMs, max) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => process.env.NODE_ENV === "test",
    keyGenerator: (req) => {
      return req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress;
    }
  });
}

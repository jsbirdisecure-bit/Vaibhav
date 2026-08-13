import { logger } from "../utils/logger.js";

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 400;
    this.name = "ValidationError";
  }
}

export class AuthenticationError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 401;
    this.name = "AuthenticationError";
  }
}

export class AuthorizationError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 403;
    this.name = "AuthorizationError";
  }
}

export class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 404;
    this.name = "NotFoundError";
  }
}

export class ConflictError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 409;
    this.name = "ConflictError";
  }
}

export class InternalServerError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 500;
    this.name = "InternalServerError";
  }
}

export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  
  logger.error(`${err.name || "Error"}: ${message}`, err);
  
  res.status(statusCode).json({
    error: err.name || "Error",
    message: message,
    statusCode: statusCode,
    timestamp: new Date().toISOString()
  });
}

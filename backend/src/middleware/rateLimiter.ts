import rateLimit from 'express-rate-limit';
import { Request } from 'express';

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests from this IP, please try again after 15 minutes.',
  },
  // Skip rate limiting for webhook endpoints (Meta webhooks should not be rate limited)
  skip: (req: Request) => {
    return req.path.startsWith('/webhooks');
  },
  // Explicitly use req.ip which respects trust proxy configuration
  keyGenerator: (req: Request) => {
    return req.ip || 'unknown';
  },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20, // 20 login attempts per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many login attempts, please try again after 15 minutes.',
  },
  // Use req.ip which respects trust proxy configuration
  keyGenerator: (req: Request) => {
    return req.ip || 'unknown';
  },
});

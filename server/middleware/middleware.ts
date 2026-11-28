import type { NextFunction, Request, Response } from 'express';
import { validationResult } from 'express-validator';

export function handleValidationErrors(req: Request, res: Response, next: NextFunction): Response | void {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const messages = errors.array().map(err => err.msg);
    return res.status(400).json({ error: 'Validation failed.', errors: messages });
  }

  next();
}

export function requireLogin(req: Request, res: Response, next: NextFunction): Response | void {
  if (!req.session.username) {
    console.warn('Login required to access this page.');
    return res.status(401).json({message: 'Please log in.'});
  }
  next();
}

export function isAdmin(req: Request, res: Response, next: NextFunction): Response | void {
  if (!req.session.user_id) {
    return res.status(401).json({message: 'Please log in.'});
  }
  if (req.session.isAdmin !== true) {
    return res.status(403).json({message: 'User is logged in, but not admin.'});
  }
  next();
}

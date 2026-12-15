import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

export default function validateRequest(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formatted = result.array().map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));

  return next(new AppError('Validation failed', 400, formatted));
}

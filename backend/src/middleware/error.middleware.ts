import { Request, Response, NextFunction } from 'express';
import { ENV } from '../config/env';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('[Global Error Caught]:', err);
  res.status(err.status || 500).json({
    error: {
      message: ENV.isProduction ? 'Internal Server Error' : (err.message || 'Internal Server Error'),
      status: err.status || 500
    }
  });
};

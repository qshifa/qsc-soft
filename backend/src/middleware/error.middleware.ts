import { Request, Response, NextFunction } from 'express';

export const errorMiddleware = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const isOperational =
    typeof err === 'object' && err !== null && 'status' in (err as any);
  const status = isOperational ? (err as any).status : 500;
  const message = isOperational
    ? (err as any).message
    : 'Internal server error';

  console.error('Unhandled error:', err);
  if (!res.headersSent) {
    res.status(status).json({ message });
  } else {
    next(err as any);
  }
};

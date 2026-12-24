import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export const authenticateToken = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization

  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : null

  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'Access denied. No token provided.',
    })
  }

  const jwtSecret = process.env.JWT_SECRET

  if (!jwtSecret) {
    return res.status(500).json({
      status: 'error',
      message: 'Authentication configuration error',
    })
  }

  try {
    const decoded = jwt.verify(token, jwtSecret)

    if (
      typeof decoded === 'string' ||
      typeof decoded.userId !== 'string'
    ) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid token payload',
      })
    }

    req.user = {
      userId: decoded.userId,
    }

    next()
  } catch {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid or expired token',
    })
  }
}
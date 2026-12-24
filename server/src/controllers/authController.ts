
import type { Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import {
  registerUser,
  loginUser,
} from '../services/authService.js'

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Name, email and password are required',
      })
    }

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string'
    ) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid input types',
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        status: 'error',
        message: 'Password must contain at least 8 characters',
      })
    }

    const user = await registerUser(
      name.trim(),
      email,
      password,
    )

    return res.status(201).json({
      status: 'success',
      message: 'User registered successfully!',
      data: user,
    })
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === '23505'
    ) {
      return res.status(409).json({
        status: 'error',
        message: 'An account with this email already exists',
      })
    }

    console.error('Registration error:', error)

    return res.status(500).json({
      status: 'error',
      message: 'Something went wrong during registration',
    })
  }
}

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        status: 'error',
        message: 'Email and password are required',
      })
    }

    const user = await loginUser(email, password)

    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password',
      })
    }

    const jwtSecret = process.env.JWT_SECRET

    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not configured')
    }

    const token = jwt.sign(
      { userId: user.id },
      jwtSecret,
      { expiresIn: '1h' },
    )

    return res.status(200).json({
      status: 'success',
      message: 'Login successful!',
      data: {
        user,
        token,
      },
    })
  } catch (error) {
    console.error('Login error:', error)

    return res.status(500).json({
      status: 'error',
      message: 'Something went wrong during login',
    })
  }
}
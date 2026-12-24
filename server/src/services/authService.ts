import bcrypt from 'bcryptjs'
import pool from '../config/database.js'

// Register a new user
export const registerUser = async (
  name: string,
  email: string,
  password: string,
) => {
  const passwordHash = await bcrypt.hash(password, 12)

  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, created_at`,
    [name, email.toLowerCase().trim(), passwordHash],
  )

  return result.rows[0]
}

// Login an existing user
export const loginUser = async (
  email: string,
  password: string,
) => {
  const result = await pool.query(
    `SELECT id, name, email, password_hash
     FROM users
     WHERE email = $1`,
    [email.toLowerCase().trim()],
  )

  const user = result.rows[0]

  if (!user) {
    return null
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password_hash,
  )

  if (!isPasswordValid) {
    return null
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
  }
}
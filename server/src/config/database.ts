import { Pool } from 'pg'
import 'dotenv/config'

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: {
    rejectUnauthorized: false,
  },
})

export const connectDatabase = async () => {
  try {
    await pool.query('SELECT 1')
    console.log('PostgreSQL connected successfully!')
  } catch (error) {
    console.error('Database connection failed:', error)
    throw error
  }
}

export default pool
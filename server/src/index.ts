import express from 'express'
import cors from 'cors'
import repositoryRoutes from './routes/repositoryRoutes.js'
import { connectDatabase } from './config/database.js'
import authRoutes from './routes/authRoutes.js'

const app = express()
const PORT = Number(process.env.PORT) || 5000

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'CommitIQ API is running!',
  })
})

app.use('/api/repositories', repositoryRoutes)
app.use('/api/auth', authRoutes)

const startServer = async () => {
  try {
    await connectDatabase()

    app.listen(PORT, () => {
      console.log(`CommitIQ server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Failed to start CommitIQ:', error)
    process.exit(1)
  }
}

startServer()
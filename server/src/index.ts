import cors from 'cors'
import express from 'express'
import repositoryRoutes from './routes/repositoryRoutes.js'

const app = express()

const PORT = 5000

app.use(cors())
app.use(express.json())

app.use(express.json())

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'CommitIQ API is running!',
  })
})

app.use('/api/repositories', repositoryRoutes)

app.listen(PORT, () => {
  console.log(`CommitIQ server running on port ${PORT}`)
})
import express from 'express'

const app = express()

const PORT = 5000

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'CommitIQ API is running!',
  })
})

app.listen(PORT, () => {
  console.log(`CommitIQ server running on port ${PORT}`)
})

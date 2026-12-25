import { Router } from 'express'
import {
  addRepository,
  getRepositories,
} from '../controllers/repositoryController.js'
import { processRepository } from '../controllers/repositoryProcessingController.js'
import { authenticateToken } from '../middleware/authMiddleware.js'

const router = Router()

// Add a repository
router.post('/', authenticateToken, addRepository)

// Get all repositories belonging to the logged-in user
router.get('/', authenticateToken, getRepositories)

// Clone and process a repository
router.post('/:id/process', authenticateToken, processRepository)

export default router
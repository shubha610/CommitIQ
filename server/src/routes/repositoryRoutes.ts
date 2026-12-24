import { Router } from 'express'
import {
  addRepository,
  getRepositories,
} from '../controllers/repositoryController.js'
import { authenticateToken } from '../middleware/authMiddleware.js'

const router = Router()

// Add a repository
router.post('/', authenticateToken, addRepository)

// Get all repositories belonging to the logged-in user
router.get('/', authenticateToken, getRepositories)

export default router
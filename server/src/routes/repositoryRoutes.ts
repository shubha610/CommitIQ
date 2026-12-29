import { Router } from 'express'
import {
  addRepository,
  getRepositories,
} from '../controllers/repositoryController.js'
import { processRepository } from '../controllers/repositoryProcessingController.js'
import {
  getRepositoryAnalysisHistory,
  getRepositoryLatestAnalysis,
} from '../controllers/analysisHistoryController.js'
import { authenticateToken } from '../middleware/authMiddleware.js'

const router = Router()

router.post('/', authenticateToken, addRepository)

router.get('/', authenticateToken, getRepositories)

router.post('/:id/process', authenticateToken, processRepository)

router.get(
  '/:id/analyses',
  authenticateToken,
  getRepositoryAnalysisHistory,
)

router.get(
  '/:id/analyses/latest',
  authenticateToken,
  getRepositoryLatestAnalysis,
)

export default router
import { Router } from 'express'
import { addRepository } from '../controllers/repositoryController.js'

const router = Router()

router.post('/', addRepository)

export default router
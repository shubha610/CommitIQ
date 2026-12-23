import type { Request, Response } from 'express'
import { validateRepositoryUrl } from '../services/repositoryService.js'

export const addRepository = (req: Request, res: Response) => {
  try {
    const { repositoryUrl } = req.body

    if (!repositoryUrl || typeof repositoryUrl !== 'string') {
      return res.status(400).json({
        status: 'error',
        message: 'Repository URL is required',
      })
    }

    const repository = validateRepositoryUrl(repositoryUrl)

    return res.status(200).json({
      status: 'success',
      message: 'Repository URL validated successfully!',
      data: repository,
    })
  } catch (error) {
    return res.status(400).json({
      status: 'error',
      message:
        error instanceof Error ? error.message : 'Invalid repository URL',
    })
  }
}
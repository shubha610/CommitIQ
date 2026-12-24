import type { Request, Response } from 'express'
import {
  saveRepository,
  getUserRepositories,
} from '../services/repositoryService.js'

// Add a new repository
export const addRepository = async (req: Request, res: Response) => {
  try {
    const { repositoryUrl } = req.body

    if (!repositoryUrl || typeof repositoryUrl !== 'string') {
      return res.status(400).json({
        status: 'error',
        message: 'Repository URL is required',
      })
    }

    const userId = req.user?.userId

    if (!userId) {
      return res.status(401).json({
        status: 'error',
        message: 'User authentication required',
      })
    }

    const repository = await saveRepository(userId, repositoryUrl)

    return res.status(201).json({
      status: 'success',
      message: 'Repository added successfully!',
      data: repository,
    })
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === '23505'
    ) {
      return res.status(409).json({
        status: 'error',
        message: 'This repository has already been added',
      })
    }

    console.error('Repository error:', error)

    return res.status(400).json({
      status: 'error',
      message:
        error instanceof Error
          ? error.message
          : 'Unable to add repository',
    })
  }
}

// Get repositories belonging to the logged-in user
export const getRepositories = async (
  req: Request,
  res: Response,
) => {
  try {
    const userId = req.user?.userId

    if (!userId) {
      return res.status(401).json({
        status: 'error',
        message: 'User authentication required',
      })
    }

    const repositories = await getUserRepositories(userId)

    return res.status(200).json({
      status: 'success',
      message: 'Repositories retrieved successfully!',
      data: repositories,
    })
  } catch (error) {
    console.error('Fetch repositories error:', error)

    return res.status(500).json({
      status: 'error',
      message: 'Unable to retrieve repositories',
    })
  }
}
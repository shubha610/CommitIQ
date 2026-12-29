import type { Request, Response } from 'express'
import {
  getAnalysisHistory,
  getLatestAnalysis,
} from '../services/analysisRunService.js'

export const getRepositoryAnalysisHistory = async (
  req: Request,
  res: Response,
) => {
  try {
    const repositoryId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id

    const userId = req.user?.userId

    if (!userId) {
      return res.status(401).json({
        status: 'error',
        message: 'Unauthorized access',
      })
    }

    const history = await getAnalysisHistory(repositoryId, userId)

    if (history === null) {
      return res.status(404).json({
        status: 'error',
        message: 'Repository not found',
      })
    }

    return res.status(200).json({
      status: 'success',
      data: {
        repositoryId,
        totalAnalyses: history.length,
        analyses: history,
      },
    })
  } catch (error) {
    console.error('Failed to retrieve analysis history:', error)

    return res.status(500).json({
      status: 'error',
      message: 'Unable to retrieve analysis history',
    })
  }
}

export const getRepositoryLatestAnalysis = async (
  req: Request,
  res: Response,
) => {
  try {
    const repositoryId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id

    const userId = req.user?.userId

    if (!userId) {
      return res.status(401).json({
        status: 'error',
        message: 'Unauthorized access',
      })
    }

    const analysis = await getLatestAnalysis(repositoryId, userId)

    if (analysis === null) {
      return res.status(404).json({
        status: 'error',
        message: 'Repository not found',
      })
    }

    if (!analysis) {
      return res.status(404).json({
        status: 'success',
        message: 'No analysis history found for this repository',
      })
    }

    return res.status(200).json({
      status: 'success',
      data: analysis,
    })
  } catch (error) {
    console.error('Failed to retrieve latest analysis:', error)

    return res.status(500).json({
      status: 'error',
      message: 'Unable to retrieve latest analysis',
    })
  }
}
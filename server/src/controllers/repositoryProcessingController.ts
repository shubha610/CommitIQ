import type { Request, Response } from 'express'
import { cloneRepository } from '../services/cloneService.js'
import { extractSourceFiles } from '../services/sourceExtractor.js'
import { detectLanguages } from '../services/languageDetector.js'

export const processRepository = async (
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

    if (!repositoryId) {
      return res.status(400).json({
        status: 'error',
        message: 'Repository ID is required',
      })
    }

    // Step 1: Clone the repository
    const cloneResult = await cloneRepository(repositoryId, userId)

    // Step 2: Extract source files
    const files = await extractSourceFiles(cloneResult.localPath)

    // Step 3: Detect programming languages
    const languages = detectLanguages(files)

    return res.status(200).json({
      status: 'success',
      message: 'Repository processed successfully',
      data: {
        repositoryId,
        totalFiles: files.length,
        languages,
        sampleFiles: files.slice(0, 10).map((file) => file.filePath),
      },
    })
  } catch (error) {
    console.error('Repository processing failed:', error)

    if (
      error instanceof Error &&
      error.message === 'Repository not found'
    ) {
      return res.status(404).json({
        status: 'error',
        message: 'Repository not found',
      })
    }

    return res.status(500).json({
      status: 'error',
      message:
        error instanceof Error
          ? error.message
          : 'Unable to process repository',
    })
  }
}
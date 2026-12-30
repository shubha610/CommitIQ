import type { Request, Response } from 'express'
import { cloneRepository } from '../services/cloneService.js'
import { extractSourceFiles } from '../services/sourceExtractor.js'
import {
  detectLanguages,
  LANGUAGE_MAP,
} from '../services/languageDetector.js'
import { analyzeRepository } from '../analysis/repositoryAnalyzer.js'
import { analyzeGitHistory } from '../analysis/gitHistoryAnalyzer.js'
import {
  createAnalysisRun,
  updateAnalysisStatus,
  completeAnalysisRun,
  failAnalysisRun,
} from '../services/analysisRunService.js'

export const processRepository = async (
  req: Request,
  res: Response,
) => {
  let analysisRunId: string | null = null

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

    const UUID_REGEX =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

    if (!UUID_REGEX.test(repositoryId)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid repository ID',
      })
    }

    // Step 1: Create an analysis record after verifying ownership
    analysisRunId = await createAnalysisRun(repositoryId, userId)

    if (!analysisRunId) {
      return res.status(404).json({
        status: 'error',
        message: 'Repository not found',
      })
    }

    // Step 2: Mark analysis as running
    await updateAnalysisStatus(analysisRunId)

    // Step 3: Clone or refresh the repository
    const cloneResult = await cloneRepository(repositoryId, userId)

    // Step 4: Extract source files
    const files = await extractSourceFiles(cloneResult.localPath)

    // Step 5: Detect programming languages
    const languages = detectLanguages(files)

    // Step 6: Prepare files for static analysis
    const analysisInput = files.map((file) => ({
      filePath: file.filePath,
      language: LANGUAGE_MAP[file.extension] ?? 'Unknown',
      content: file.content,
    }))

    // Step 7: Run static code analysis
    const analysis = analyzeRepository(analysisInput)

    // Step 8: Run Git history analysis
    const gitHistory = await analyzeGitHistory(
      cloneResult.localPath,
    )

    // Step 9: Prepare complete analysis results
    const analysisResults = {
      totalFiles: files.length,
      languages,
      analysis,
      gitHistory,
      sampleFiles: files.slice(0, 10).map((file) => file.filePath),
    }

    // Step 10: Save results and commit SHA
    await completeAnalysisRun(
      analysisRunId,
      cloneResult.commitSha,
      analysisResults,
    )

    return res.status(200).json({
      status: 'success',
      message: 'Repository processed and analyzed successfully',
      data: {
        analysisRunId,
        repositoryId,
        commitSha: cloneResult.commitSha,
        ...analysisResults,
      },
    })
  } catch (error) {
    console.error('Repository processing failed:', error)

    // Mark the analysis as failed if a record was created
    if (analysisRunId) {
      try {
        await failAnalysisRun(analysisRunId)
      } catch (databaseError) {
        console.error(
          'Failed to update analysis status:',
          databaseError,
        )
      }
    }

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
      message: 'Unable to process repository. Please try again later.',
    })
  }
}
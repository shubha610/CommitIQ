import type {
  FileMetrics,
  RepositoryMetrics,
} from './analysisTypes.js'

import { analyzeFile } from './fileAnalyzer.js'
import { detectCodeSmells } from './smellAnalyzer.js'
import { calculateMaintainability } from './maintainabilityAnalyzer.js'

export interface SourceFileInput {
  filePath: string
  language: string
  content: string
}

const SUPPORTED_LANGUAGES = ['JavaScript', 'TypeScript']

export const analyzeRepository = (
  sourceFiles: SourceFileInput[],
): RepositoryMetrics => {
  const supportedFiles = sourceFiles.filter((file) =>
    SUPPORTED_LANGUAGES.includes(file.language),
  )

  const unsupportedFiles = sourceFiles
    .filter((file) => !SUPPORTED_LANGUAGES.includes(file.language))
    .map((file) => file.filePath)

  const files: FileMetrics[] = supportedFiles.map((file) =>
    analyzeFile(file.filePath, file.language, file.content),
  )

  const codeSmells = files.flatMap((file) =>
    detectCodeSmells(file),
  )

  const maintainability = calculateMaintainability(
    files,
    codeSmells,
  )

  return {
    totalFiles: sourceFiles.length,
    analyzedFiles: files.length,
    unsupportedFiles,
    totalLines: files.reduce(
      (total, file) => total + file.totalLines,
      0,
    ),
    totalCodeLines: files.reduce(
      (total, file) => total + file.codeLines,
      0,
    ),
    totalBlankLines: files.reduce(
      (total, file) => total + file.blankLines,
      0,
    ),
    totalCommentLines: files.reduce(
      (total, file) => total + file.commentLines,
      0,
    ),
    totalFunctions: files.reduce(
      (total, file) => total + file.functionCount,
      0,
    ),
    totalClasses: files.reduce(
      (total, file) => total + file.classCount,
      0,
    ),
    files,
    codeSmells,
    maintainability,
  }
}
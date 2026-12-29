import type { FileMetrics } from './analysisTypes.js'
import { parseSourceFile } from './astParser.js'
import { calculateLOC } from './locAnalyzer.js'

export const analyzeFile = (
  filePath: string,
  language: string,
  sourceCode: string,
): FileMetrics => {
  const loc = calculateLOC(sourceCode)

  const parsed = parseSourceFile(sourceCode, filePath)

  return {
    filePath,
    language,

    totalLines: loc.totalLines,
    codeLines: loc.codeLines,
    blankLines: loc.blankLines,
    commentLines: loc.commentLines,

    functionCount: parsed.functions.length,
    classCount: parsed.classCount,

    functions: parsed.functions,
  }
}
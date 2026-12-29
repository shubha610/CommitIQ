import type {
  CodeSmell,
  FileMetrics,
} from './analysisTypes.js'

export const detectCodeSmells = (
  file: FileMetrics,
): CodeSmell[] => {
  const smells: CodeSmell[] = []

  for (const func of file.functions) {
    const functionLength = func.endLine - func.line + 1

    if (functionLength > 50) {
      smells.push({
        type: 'Long Function',
        severity: functionLength > 100 ? 'high' : 'medium',
        message: `Function ${func.name} is too long and may be difficult to maintain.`,
        filePath: file.filePath,
        functionName: func.name,
        line: func.line,
        metricValue: functionLength,
      })
    }

    if (func.parameterCount > 5) {
      smells.push({
        type: 'Too Many Parameters',
        severity: func.parameterCount > 8 ? 'high' : 'medium',
        message: `Function ${func.name} has too many parameters.`,
        filePath: file.filePath,
        functionName: func.name,
        line: func.line,
        metricValue: func.parameterCount,
      })
    }

    if (func.cyclomaticComplexity > 10) {
      smells.push({
        type: 'High Complexity',
        severity:
          func.cyclomaticComplexity > 20 ? 'high' : 'medium',
        message: `Function ${func.name} has high cyclomatic complexity.`,
        filePath: file.filePath,
        functionName: func.name,
        line: func.line,
        metricValue: func.cyclomaticComplexity,
      })
    }

    if (func.maxNestingDepth > 4) {
      smells.push({
        type: 'Deep Nesting',
        severity: func.maxNestingDepth > 6 ? 'high' : 'medium',
        message: `Function ${func.name} contains deeply nested control structures.`,
        filePath: file.filePath,
        functionName: func.name,
        line: func.line,
        metricValue: func.maxNestingDepth,
      })
    }
  }

  return smells
}
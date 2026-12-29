export interface FunctionMetrics {
  name: string
  line: number
  endLine: number
  parameterCount: number
  cyclomaticComplexity: number
  maxNestingDepth: number
}

export interface FileMetrics {
  filePath: string
  language: string
  totalLines: number
  codeLines: number
  blankLines: number
  commentLines: number
  functionCount: number
  classCount: number
  functions: FunctionMetrics[]
}

export interface RepositoryMetrics {
  totalFiles: number
  totalLines: number
  totalCodeLines: number
  totalBlankLines: number
  totalCommentLines: number
  totalFunctions: number
  totalClasses: number
  files: FileMetrics[]
  codeSmells: CodeSmell[]
  maintainability: MaintainabilityMetrics
  analyzedFiles: number
unsupportedFiles: string[]
}

export interface CodeSmell {
  type: string
  severity: 'low' | 'medium' | 'high'
  message: string
  filePath: string
  functionName: string
  line: number
  metricValue: number
}

export interface MaintainabilityMetrics {
  score: number
  averageComplexity: number
  averageNestingDepth: number
  totalCodeSmells: number
}
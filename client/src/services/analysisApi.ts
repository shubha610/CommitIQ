const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/repositories`
export interface MaintainabilityMetrics {
  score: number
  averageComplexity: number
  averageNestingDepth: number
  totalCodeSmells: number
}

export interface RepositoryAnalysis {
  totalFiles: number
  analyzedFiles: number
  totalFunctions: number
  totalClasses: number
  maintainability: MaintainabilityMetrics
  codeSmells: {
    type: string
    severity: 'low' | 'medium' | 'high'
    message: string
    filePath: string
    functionName: string
    line: number
    metricValue: number
  }[]
}

export interface GitHistoryMetrics {
  totalCommits: number
  commitsLast30Days: number
  dailyActivity: {
    date: string
    commits: number
  }[]
  frequentlyModifiedFiles: {
    filePath: string
    changes: number
  }[]
}

export interface AnalysisResults {
  totalFiles: number
  analysis: RepositoryAnalysis
  gitHistory: GitHistoryMetrics
}

export interface AnalysisRun {
  id: string
  repository_id: string
  status: string
  commit_sha: string | null
  results: AnalysisResults
  created_at: string
}

interface AnalysisResponse {
  status: string
  message?: string
  data: AnalysisRun
}

export const getLatestAnalysis = async (
  repositoryId: string,
  token: string,
): Promise<AnalysisRun | null> => {
  const response = await fetch(
    `${API_URL}/${repositoryId}/analyses/latest`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  )

  if (response.status === 404) {
    return null
  }

  const result = (await response.json()) as AnalysisResponse

  if (!response.ok) {
    throw new Error(
      result.message || 'Failed to fetch repository analysis',
    )
  }

  return result.data
}

export interface AnalysisHistoryResponse {
  repositoryId: string
  totalAnalyses: number
  analyses: AnalysisRun[]
}

export const getAnalysisHistory = async (
  repositoryId: string,
  token: string,
): Promise<AnalysisHistoryResponse> => {
  const response = await fetch(
    `${API_URL}/${repositoryId}/analyses`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  )

  const result = await response.json()

  if (!response.ok) {
    throw new Error(
      result.message || 'Failed to fetch analysis history',
    )
  }

  return result.data as AnalysisHistoryResponse
}

export const processRepository = async (
  repositoryId: string,
  token: string,
) => {
  const response = await fetch(
    `${API_URL}/${repositoryId}/process`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  )

  const result = await response.json()

  if (!response.ok) {
    throw new Error(
      result.message || 'Failed to process repository',
    )
  }

  return result
}
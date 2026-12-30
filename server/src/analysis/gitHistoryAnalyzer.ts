import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const executeFile = promisify(execFile)

// Structure of the Git history analysis results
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

// Analyze Git history of a repository
export const analyzeGitHistory = async (
  repositoryPath: string,
): Promise<GitHistoryMetrics> => {
  const { stdout } = await executeFile(
    'git',
    [
      '-C',
      repositoryPath,
      'log',
      '--format=COMMIT_DATE:%ad',
      '--date=short',
      '--name-only',
    ],
    {
      timeout: 30000,
      maxBuffer: 10 * 1024 * 1024,
    },
  )

  const dailyActivity = new Map<string, number>()
  const fileChanges = new Map<string, number>()

  let totalCommits = 0
  let commitsLast30Days = 0

  const cutoffDate = new Date(
    Date.now() - 30 * 24 * 60 * 60 * 1000,
  )

  const lines = stdout.split(/\r?\n/)

  for (const line of lines) {
    if (line.startsWith('COMMIT_DATE:')) {
      totalCommits++

      const date = line.replace('COMMIT_DATE:', '').trim()

      dailyActivity.set(
        date,
        (dailyActivity.get(date) ?? 0) + 1,
      )

      const commitDate = new Date(`${date}T00:00:00Z`)

      if (commitDate >= cutoffDate) {
        commitsLast30Days++
      }
    } else {
      const filePath = line.trim()

      if (filePath) {
        fileChanges.set(
          filePath,
          (fileChanges.get(filePath) ?? 0) + 1,
        )
      }
    }
  }

  const dailyActivityResults = Array.from(
    dailyActivity,
    ([date, commits]) => ({
      date,
      commits,
    }),
  ).sort((a, b) => a.date.localeCompare(b.date))

  const frequentlyModifiedFiles = Array.from(
    fileChanges,
    ([filePath, changes]) => ({
      filePath,
      changes,
    }),
  )
    .sort((a, b) => b.changes - a.changes)
    .slice(0, 10)

  return {
    totalCommits,
    commitsLast30Days,
    dailyActivity: dailyActivityResults,
    frequentlyModifiedFiles,
  }
}
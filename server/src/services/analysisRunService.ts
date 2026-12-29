import pool from '../config/database.js'

export const createAnalysisRun = async (
  repositoryId: string,
  userId: string,
): Promise<string | null> => {
  const result = await pool.query(
    `INSERT INTO analysis_runs (repository_id, status)
     SELECT id, 'pending'
     FROM repositories
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [repositoryId, userId],
  )

  return result.rows[0]?.id ?? null
}

export const updateAnalysisStatus = async (
  analysisRunId: string,
): Promise<void> => {
  const result = await pool.query(
    `UPDATE analysis_runs
     SET status = 'running'
     WHERE id = $1 AND status = 'pending'`,
    [analysisRunId],
  )

  if (result.rowCount === 0) {
    throw new Error('Unable to transition analysis to running')
  }
}

export const completeAnalysisRun = async (
  analysisRunId: string,
  commitSha: string | null,
  results: unknown,
): Promise<void> => {
  const result = await pool.query(
    `UPDATE analysis_runs
     SET status = 'completed',
         commit_sha = $1,
         results = $2
     WHERE id = $3 AND status = 'running'`,
    [commitSha, JSON.stringify(results), analysisRunId],
  )

  if (result.rowCount === 0) {
    throw new Error('Unable to complete analysis run')
  }
}

export const failAnalysisRun = async (
  analysisRunId: string,
): Promise<void> => {
  const result = await pool.query(
    `UPDATE analysis_runs
     SET status = 'failed'
     WHERE id = $1
       AND status IN ('pending', 'running')`,
    [analysisRunId],
  )

  if (result.rowCount === 0) {
    throw new Error('Unable to mark analysis as failed')
  }
}

export const getAnalysisHistory = async (
  repositoryId: string,
  userId: string,
) => {
  const repositoryResult = await pool.query(
    `SELECT id
     FROM repositories
     WHERE id = $1 AND user_id = $2`,
    [repositoryId, userId],
  )

  if (repositoryResult.rows.length === 0) {
    return null
  }

  const result = await pool.query(
    `SELECT
       id,
       repository_id,
       status,
       commit_sha,
       results,
       created_at
     FROM analysis_runs
     WHERE repository_id = $1
     ORDER BY created_at DESC
     LIMIT 20`,
    [repositoryId],
  )

  return result.rows
}

export const getLatestAnalysis = async (
  repositoryId: string,
  userId: string,
) => {
  const repositoryResult = await pool.query(
    `SELECT id
     FROM repositories
     WHERE id = $1 AND user_id = $2`,
    [repositoryId, userId],
  )

  if (repositoryResult.rows.length === 0) {
    return null
  }

  const result = await pool.query(
    `SELECT
       id,
       repository_id,
       status,
       commit_sha,
       results,
       created_at
     FROM analysis_runs
     WHERE repository_id = $1
     ORDER BY created_at DESC
     LIMIT 1`,
    [repositoryId],
  )

  return result.rows[0] ?? null
}
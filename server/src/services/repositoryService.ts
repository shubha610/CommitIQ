import pool from '../config/database.js'

export const validateRepositoryUrl = (repositoryUrl: string) => {
  const parsedUrl = new URL(repositoryUrl)

  if (
    parsedUrl.protocol !== 'https:' ||
    parsedUrl.hostname !== 'github.com'
  ) {
    throw new Error('Only HTTPS GitHub repository URLs are allowed')
  }

  const pathParts = parsedUrl.pathname.split('/').filter(Boolean)

  if (pathParts.length !== 2) {
    throw new Error('Invalid GitHub repository URL')
  }

  const owner = pathParts[0]
  const repo = pathParts[1].replace(/\.git$/, '')

  return {
    owner,
    repo,
    repositoryUrl: `https://github.com/${owner}/${repo}`,
  }
}

// Save repository in PostgreSQL
export const saveRepository = async (
  userId: string,
  repositoryUrl: string,
) => {
  const repository = validateRepositoryUrl(repositoryUrl)

  const result = await pool.query(
    `INSERT INTO repositories (user_id, name, owner, github_url)
     VALUES ($1, $2, $3, $4)
     RETURNING id, user_id, name, owner, github_url, created_at`,
    [
      userId,
      repository.repo,
      repository.owner,
      repository.repositoryUrl,
    ],
  )

  return result.rows[0]
}
// Get repositories belonging to a user
export const getUserRepositories = async (userId: string) => {
  const result = await pool.query(
    `SELECT id, user_id, name, owner, github_url, created_at
     FROM repositories
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId],
  )

  return result.rows
}
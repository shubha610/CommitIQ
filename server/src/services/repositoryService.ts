import pool from '../config/database.js'
import { fetchGitHubRepository } from './githubService.js'

export const validateRepositoryUrl = (repositoryUrl: string) => {
  let parsedUrl: URL

  try {
    parsedUrl = new URL(repositoryUrl)
  } catch {
    throw new Error('Please enter a valid GitHub repository URL')
  }

  if (
    parsedUrl.protocol !== 'https:' ||
    parsedUrl.hostname !== 'github.com' ||
    parsedUrl.port !== '' ||
    parsedUrl.username !== '' ||
    parsedUrl.password !== ''
  ) {
    throw new Error('Only HTTPS GitHub repository URLs are allowed')
  }

  const pathParts = parsedUrl.pathname.split('/').filter(Boolean)

  if (pathParts.length !== 2) {
    throw new Error('Invalid GitHub repository URL')
  }

  const owner = pathParts[0]
  const repo = pathParts[1].replace(/\.git$/, '')

  if (!owner || !repo) {
    throw new Error('Invalid GitHub repository URL')
  }

  return {
    owner,
    repo,
    repositoryUrl: `https://github.com/${owner}/${repo}`,
  }
}

// Verify repository using GitHub API and save it in PostgreSQL
export const saveRepository = async (
  userId: string,
  repositoryUrl: string,
) => {
  const parsedRepository = validateRepositoryUrl(repositoryUrl)

  // Retrieve actual repository information from GitHub
  const githubRepository = await fetchGitHubRepository(
    parsedRepository.owner,
    parsedRepository.repo,
  )

  // Save verified repository information
  const result = await pool.query(
    `INSERT INTO repositories
      (user_id, name, owner, github_url, description, default_branch, visibility)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, user_id, name, owner, github_url,
               description, default_branch, visibility, created_at`,
    [
      userId,
      githubRepository.name,
      githubRepository.owner.login,
      githubRepository.html_url,
      githubRepository.description,
      githubRepository.default_branch,
      githubRepository.visibility,
    ],
  )

  return result.rows[0]
}

// Get repositories belonging to a user
export const getUserRepositories = async (userId: string) => {
  const result = await pool.query(
    `SELECT id, user_id, name, owner, github_url,
            description, default_branch, visibility, created_at
     FROM repositories
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId],
  )

  return result.rows
}
import pool from '../config/database.js'
import path from 'node:path'
import fs from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const executeFile = promisify(execFile)

const WORKSPACE_PATH = path.resolve(
  process.cwd(),
  'storage',
  'repositories',
)

export const cloneRepository = async (
  repositoryId: string,
  userId: string,
) => {
  // Retrieve repository belonging to the authenticated user
  const result = await pool.query(
    `SELECT id, owner, name, github_url, default_branch
     FROM repositories
     WHERE id = $1 AND user_id = $2`,
    [repositoryId, userId],
  )

  const repository = result.rows[0]

  if (!repository) {
    throw new Error('Repository not found')
  }

  // Only allow HTTPS GitHub repositories
  const repositoryUrl = new URL(repository.github_url)

  if (
    repositoryUrl.protocol !== 'https:' ||
    repositoryUrl.hostname !== 'github.com'
  ) {
    throw new Error('Invalid repository URL')
  }

  // Use database UUID as directory name
  // This prevents directory traversal through repository names.
  const destination = path.resolve(
    WORKSPACE_PATH,
    repository.id,
  )

  await fs.mkdir(WORKSPACE_PATH, { recursive: true })

  // Avoid cloning the same repository repeatedly
  try {
    await fs.access(path.join(destination, '.git'))

    return {
      repositoryId: repository.id,
      localPath: destination,
      message: 'Repository already cloned',
    }
  } catch {
    // Repository has not been cloned yet.
  }

  const branch = repository.default_branch

  if (!branch) {
    throw new Error('Repository default branch is unavailable')
  }

  try {
    await executeFile(
      'git',
      [
        'clone',
        '--depth',
        '1',
        '--single-branch',
        `--branch=${branch}`,
        repository.github_url,
        destination,
      ],
      {
        timeout: 120000,
        maxBuffer: 10 * 1024 * 1024,
      },
    )
  } catch (error) {
    await fs.rm(destination, {
      recursive: true,
      force: true,
    })

    console.error('Git clone failed:', error)

    throw new Error(
      'Unable to clone repository. Please check its availability.',
    )
  }

  return {
    repositoryId: repository.id,
    localPath: destination,
    message: 'Repository cloned successfully',
  }
}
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

const GIT_HISTORY_DEPTH = 100

// Retrieve the exact commit currently checked out
const getCommitSha = async (
  repositoryPath: string,
): Promise<string> => {
  const { stdout } = await executeFile(
    'git',
    ['-C', repositoryPath, 'rev-parse', 'HEAD'],
  )

  return stdout.trim()
}

// Refresh an existing repository with the latest GitHub changes
const refreshRepository = async (
  repositoryPath: string,
  branch: string,
): Promise<void> => {
  // Step 1: Fetch the latest changes from GitHub
  await executeFile(
  'git',
  [
    '-C',
    repositoryPath,
    'fetch',
    `--depth=${GIT_HISTORY_DEPTH}`,
    'origin',
    `refs/heads/${branch}`,
  ],
  {
    timeout: 120000,
    maxBuffer: 10 * 1024 * 1024,
  },
)

  // Step 2: Update the local repository
  await executeFile(
    'git',
    ['-C', repositoryPath, 'reset', '--hard', 'FETCH_HEAD'],
  )

  // Step 3: Remove untracked and ignored files
  await executeFile(
    'git',
    ['-C', repositoryPath, 'clean', '-fdx'],
  )
}

export const cloneRepository = async (
  repositoryId: string,
  userId: string,
) => {
  // Step 1: Verify repository ownership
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

  // Step 2: Validate GitHub URL
  const repositoryUrl = new URL(repository.github_url)

  if (
    repositoryUrl.protocol !== 'https:' ||
    repositoryUrl.hostname !== 'github.com'
  ) {
    throw new Error('Invalid repository URL')
  }

  // Step 3: Validate default branch
  const branch = repository.default_branch

  if (!branch) {
    throw new Error('Repository default branch is unavailable')
  }

  // Step 4: Prepare repository destination
  const destination = path.resolve(
    WORKSPACE_PATH,
    repository.id,
  )

  await fs.mkdir(WORKSPACE_PATH, { recursive: true })

  const gitDirectory = path.join(destination, '.git')

  // Step 5: Check whether the repository already exists
  let repositoryExists = false

  try {
    await fs.access(gitDirectory)
    repositoryExists = true
  } catch {
    repositoryExists = false
  }

  // Step 6: Refresh an existing repository
  if (repositoryExists) {
    try {
      await refreshRepository(destination, branch)

      const commitSha = await getCommitSha(destination)

      return {
        repositoryId: repository.id,
        localPath: destination,
        commitSha,
        message: 'Repository updated successfully',
      }
    } catch (error) {
      console.error('Repository refresh failed:', error)

      throw new Error(
        'Unable to update repository with the latest changes.',
      )
    }
  }

  // Step 7: Clone the repository for the first time
  try {
    await executeFile(
      'git',
      [
        'clone',
        '--depth',
String(GIT_HISTORY_DEPTH),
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

    const commitSha = await getCommitSha(destination)

    return {
      repositoryId: repository.id,
      localPath: destination,
      commitSha,
      message: 'Repository cloned successfully',
    }
  } catch (error) {
    // Remove incomplete clone if cloning fails
    await fs.rm(destination, {
      recursive: true,
      force: true,
    })

    console.error('Git clone failed:', error)

    throw new Error(
      'Unable to clone repository. Please check its availability.',
    )
  }
}
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

import { analyzeGitHistory } from './gitHistoryAnalyzer.js'

const executeFile = promisify(execFile)

test('should correctly analyze Git commit history', async () => {
  const repositoryPath = await mkdtemp(
    path.join(os.tmpdir(), 'commitiq-test-'),
  )

  try {
    await executeFile('git', ['init'], {
      cwd: repositoryPath,
    })

    await executeFile(
      'git',
      ['config', 'user.name', 'CommitIQ Test'],
      { cwd: repositoryPath },
    )

    await executeFile(
      'git',
      ['config', 'user.email', 'test@commitiq.com'],
      { cwd: repositoryPath },
    )

    const createCommit = async (
      filePath: string,
      content: string,
      daysAgo: number,
    ) => {
      const fullPath = path.join(repositoryPath, filePath)

      await mkdir(path.dirname(fullPath), { recursive: true })
      await writeFile(fullPath, content)

      await executeFile('git', ['add', '.'], {
        cwd: repositoryPath,
      })

      const date = new Date(
        Date.now() - daysAgo * 24 * 60 * 60 * 1000,
      ).toISOString()

      await executeFile('git', ['commit', '-m', 'Test commit'], {
        cwd: repositoryPath,
        env: {
          ...process.env,
          GIT_AUTHOR_DATE: date,
          GIT_COMMITTER_DATE: date,
        },
      })
    }

    await createCommit('src/app.ts', 'First version', 3)
    await createCommit('src/app.ts', 'Second version', 2)
    await createCommit('README.md', 'Documentation', 1)

    const result = await analyzeGitHistory(repositoryPath)

    assert.equal(result.totalCommits, 3)
    assert.equal(result.commitsLast30Days, 3)

    assert.equal(result.dailyActivity.length, 3)

    const appFile = result.frequentlyModifiedFiles.find(
      (file) => file.filePath === 'src/app.ts',
    )

    assert.equal(appFile?.changes, 2)

    const readmeFile = result.frequentlyModifiedFiles.find(
      (file) => file.filePath === 'README.md',
    )

    assert.equal(readmeFile?.changes, 1)
  } finally {
    await rm(repositoryPath, {
      recursive: true,
      force: true,
    })
  }
})
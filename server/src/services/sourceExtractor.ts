import fs from 'node:fs/promises'
import path from 'node:path'

const IGNORED_DIRECTORIES = new Set([
  '.git',
  'node_modules',
  'dist',
  'build',
  'coverage',
  '.next',
  '.venv',
  'venv',
  '__pycache__',
  '.idea',
  '.vscode',
])

const IGNORED_FILES = new Set([
  '.env',
  '.env.local',
  '.env.production',
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
])

const SOURCE_EXTENSIONS = new Set([
  '.js',
  '.jsx',
  '.ts',
  '.tsx',
  '.py',
  '.java',
  '.cpp',
  '.c',
  '.h',
  '.hpp',
  '.cs',
  '.go',
  '.rs',
  '.php',
  '.rb',
  '.swift',
  '.kt',
  '.html',
  '.css',
  '.scss',
  '.sql',
])

const MAX_FILES = 3000
const MAX_FILE_SIZE = 1024 * 1024

export interface ExtractedFile {
  filePath: string
  extension: string
  size: number
  content: string
}

export const extractSourceFiles = async (
  repositoryPath: string,
): Promise<ExtractedFile[]> => {
  const extractedFiles: ExtractedFile[] = []

  const rootPath = path.resolve(repositoryPath)

  const scanDirectory = async (directory: string): Promise<void> => {
    if (extractedFiles.length >= MAX_FILES) {
      return
    }

    const entries = await fs.readdir(directory, {
      withFileTypes: true,
    })

    for (const entry of entries) {
      if (extractedFiles.length >= MAX_FILES) {
        break
      }

      const fullPath = path.join(directory, entry.name)

      // Ignore symbolic links for safety
      if (entry.isSymbolicLink()) {
        continue
      }

      if (entry.isDirectory()) {
        if (IGNORED_DIRECTORIES.has(entry.name)) {
          continue
        }

        await scanDirectory(fullPath)
        continue
      }

      if (!entry.isFile()) {
        continue
      }

      if (IGNORED_FILES.has(entry.name)) {
        continue
      }

      const extension = path.extname(entry.name).toLowerCase()

      if (!SOURCE_EXTENSIONS.has(extension)) {
        continue
      }

      const stats = await fs.stat(fullPath)

      if (stats.size > MAX_FILE_SIZE) {
        continue
      }

      const content = await fs.readFile(fullPath, 'utf-8')

      const relativePath = path.relative(
        rootPath,
        fullPath,
      )

      extractedFiles.push({
        filePath: relativePath,
        extension,
        size: stats.size,
        content,
      })
    }
  }

  await scanDirectory(rootPath)

  return extractedFiles
}
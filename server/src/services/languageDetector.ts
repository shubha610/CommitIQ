import type { ExtractedFile } from './sourceExtractor.js'

export const LANGUAGE_MAP: Record<string, string> = {
  '.js': 'JavaScript',
  '.jsx': 'JavaScript',
  '.ts': 'TypeScript',
  '.tsx': 'TypeScript',
  '.py': 'Python',
  '.java': 'Java',
  '.cpp': 'C++',
  '.c': 'C',
  '.h': 'C/C++',
  '.hpp': 'C++',
  '.cs': 'C#',
  '.go': 'Go',
  '.rs': 'Rust',
  '.php': 'PHP',
  '.rb': 'Ruby',
  '.swift': 'Swift',
  '.kt': 'Kotlin',
  '.html': 'HTML',
  '.css': 'CSS',
  '.scss': 'SCSS',
  '.sql': 'SQL',
}

export const detectLanguages = (
  files: ExtractedFile[],
) => {
  const languageStats: Record<
    string,
    {
      fileCount: number
      totalLines: number
    }
  > = {}

  for (const file of files) {
    const language = LANGUAGE_MAP[file.extension]

    if (!language) {
      continue
    }

    if (!languageStats[language]) {
      languageStats[language] = {
        fileCount: 0,
        totalLines: 0,
      }
    }

    languageStats[language].fileCount += 1

    const lines = file.content.split(/\r\n|\r|\n/).length

    languageStats[language].totalLines += lines
  }

  return languageStats
}
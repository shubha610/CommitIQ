
import ts from 'typescript'

export interface LOCMetrics {
  totalLines: number
  codeLines: number
  blankLines: number
  commentLines: number
}

export const calculateLOC = (sourceCode: string): LOCMetrics => {
  if (sourceCode.length === 0) {
    return {
      totalLines: 0,
      codeLines: 0,
      blankLines: 0,
      commentLines: 0,
    }
  }

  const lines = sourceCode.split(/\r\n|\n|\r/)

  // Avoid counting an extra line after a trailing newline.
  if (/\r\n$|\n$|\r$/.test(sourceCode)) {
    lines.pop()
  }

  const hasCode = new Array(lines.length).fill(false)
  const hasComment = new Array(lines.length).fill(false)

  const scanner = ts.createScanner(
    ts.ScriptTarget.Latest,
    false,
    ts.LanguageVariant.Standard,
    sourceCode,
  )

  while (true) {
    const token = scanner.scan()

    if (token === ts.SyntaxKind.EndOfFileToken) {
      break
    }

    const tokenText = scanner.getTokenText()
    const start = scanner.getTokenPos()

    const isComment =
      token === ts.SyntaxKind.SingleLineCommentTrivia ||
      token === ts.SyntaxKind.MultiLineCommentTrivia

    const isWhitespace =
      token === ts.SyntaxKind.WhitespaceTrivia ||
      token === ts.SyntaxKind.NewLineTrivia

    if (isWhitespace) {
      continue
    }

    for (let i = 0; i < tokenText.length; i++) {
      const character = tokenText[i]

      if (character === '\r' || character === '\n') {
        continue
      }

      if (/\s/.test(character)) {
        continue
      }

      const absolutePosition = start + i
      const precedingText = sourceCode.slice(0, absolutePosition)
      const lineNumber = (precedingText.match(/\r\n|\n|\r/g) || []).length

      if (lineNumber >= lines.length) {
        continue
      }

      if (isComment) {
        hasComment[lineNumber] = true
      } else {
        hasCode[lineNumber] = true
      }
    }
  }

  let codeLines = 0
  let blankLines = 0
  let commentLines = 0

  for (let i = 0; i < lines.length; i++) {
    if (hasCode[i]) {
      codeLines++
    } else if (hasComment[i]) {
      commentLines++
    } else {
      blankLines++
    }
  }

  return {
    totalLines: lines.length,
    codeLines,
    blankLines,
    commentLines,
  }
}
import ts from 'typescript'
import type { FunctionMetrics } from './analysisTypes.js'

export interface ParsedFile {
  functions: FunctionMetrics[]
  classCount: number
}

const calculateCyclomaticComplexity = (
  functionNode: ts.FunctionLikeDeclaration,
): number => {
  let complexity = 1

  const visit = (node: ts.Node): void => {
    // Don't include decisions belonging to nested functions.
    if (
      node !== functionNode &&
      (ts.isFunctionDeclaration(node) ||
        ts.isMethodDeclaration(node) ||
        ts.isConstructorDeclaration(node) ||
        ts.isGetAccessorDeclaration(node) ||
        ts.isSetAccessorDeclaration(node) ||
        ts.isArrowFunction(node) ||
        ts.isFunctionExpression(node))
    ) {
      return
    }

    if (ts.isIfStatement(node)) complexity++

    if (
      ts.isForStatement(node) ||
      ts.isForInStatement(node) ||
      ts.isForOfStatement(node) ||
      ts.isWhileStatement(node) ||
      ts.isDoStatement(node)
    ) {
      complexity++
    }

    if (ts.isCaseClause(node)) complexity++

    if (ts.isCatchClause(node)) complexity++

    if (ts.isConditionalExpression(node)) complexity++

    if (ts.isBinaryExpression(node)) {
      const operator = node.operatorToken.kind

      if (
        operator === ts.SyntaxKind.AmpersandAmpersandToken ||
        operator === ts.SyntaxKind.BarBarToken ||
        operator === ts.SyntaxKind.QuestionQuestionToken
      ) {
        complexity++
      }
    }

    ts.forEachChild(node, visit)
  }

  if (functionNode.body) {
    visit(functionNode.body)
  }

  return complexity
}

const calculateMaxNestingDepth = (
  functionNode: ts.FunctionLikeDeclaration,
): number => {
  let maxDepth = 0

  const visit = (node: ts.Node, currentDepth: number): void => {
    if (
      ts.isFunctionDeclaration(node) ||
      ts.isMethodDeclaration(node) ||
      ts.isConstructorDeclaration(node) ||
      ts.isGetAccessorDeclaration(node) ||
      ts.isSetAccessorDeclaration(node) ||
      ts.isArrowFunction(node) ||
      ts.isFunctionExpression(node)
    ) {
      return
    }

    let nextDepth = currentDepth

    if (
      ts.isIfStatement(node) ||
      ts.isForStatement(node) ||
      ts.isForInStatement(node) ||
      ts.isForOfStatement(node) ||
      ts.isWhileStatement(node) ||
      ts.isDoStatement(node) ||
      ts.isSwitchStatement(node) ||
      ts.isTryStatement(node)
    ) {
      nextDepth++
    }

    maxDepth = Math.max(maxDepth, nextDepth)

    ts.forEachChild(node, (child) => visit(child, nextDepth))
  }

  if (functionNode.body) {
    visit(functionNode.body, 0)
  }

  return maxDepth
}

export const parseSourceFile = (
  sourceCode: string,
  filePath: string,
): ParsedFile => {
  const sourceFile = ts.createSourceFile(
    filePath,
    sourceCode,
    ts.ScriptTarget.Latest,
    true,
  )

  const functions: FunctionMetrics[] = []
  let classCount = 0

  const visit = (node: ts.Node): void => {
    if (ts.isClassDeclaration(node) || ts.isClassExpression(node)) {
      classCount++
    }

    if (
      ts.isFunctionDeclaration(node) ||
      ts.isMethodDeclaration(node) ||
      ts.isConstructorDeclaration(node) ||
      ts.isGetAccessorDeclaration(node) ||
      ts.isSetAccessorDeclaration(node) ||
      ts.isArrowFunction(node) ||
      ts.isFunctionExpression(node)
    ) {
      // Ignore declarations without implementations.
      if (node.body) {
        let name = 'anonymous'

        if (
          ts.isFunctionDeclaration(node) ||
          ts.isMethodDeclaration(node) ||
          ts.isGetAccessorDeclaration(node) ||
          ts.isSetAccessorDeclaration(node)
        ) {
          name = node.name?.getText(sourceFile) ?? 'anonymous'
        } else if (ts.isConstructorDeclaration(node)) {
          name = 'constructor'
        } else {
          const parent = node.parent

          if (
            ts.isVariableDeclaration(parent) &&
            ts.isIdentifier(parent.name)
          ) {
            name = parent.name.getText(sourceFile)
          } else if (ts.isPropertyAssignment(parent)) {
            name = parent.name.getText(sourceFile)
          } else if (ts.isPropertyDeclaration(parent)) {
            name = parent.name.getText(sourceFile)
          }
        }

        const startLine =
          sourceFile.getLineAndCharacterOfPosition(
            node.getStart(sourceFile),
          ).line + 1

        const endLine =
          sourceFile.getLineAndCharacterOfPosition(
            node.getEnd(),
          ).line + 1

        functions.push({
          name,
          line: startLine,
          endLine,
          parameterCount: node.parameters.length,
          cyclomaticComplexity: calculateCyclomaticComplexity(node),
          maxNestingDepth: calculateMaxNestingDepth(node),
        })
      }
    }

    ts.forEachChild(node, visit)
  }

  visit(sourceFile)

  return {
    functions,
    classCount,
  }
}
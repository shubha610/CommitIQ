import type {
  CodeSmell,
  FileMetrics,
  MaintainabilityMetrics,
} from './analysisTypes.js'

export const calculateMaintainability = (
  files: FileMetrics[],
  smells: CodeSmell[],
): MaintainabilityMetrics => {
  const functions = files.flatMap((file) => file.functions)

  if (functions.length === 0) {
    return {
      score: 100,
      averageComplexity: 0,
      averageNestingDepth: 0,
      totalCodeSmells: smells.length,
    }
  }

  const averageComplexity =
    functions.reduce(
      (total, func) => total + func.cyclomaticComplexity,
      0,
    ) / functions.length

  const averageNestingDepth =
    functions.reduce(
      (total, func) => total + func.maxNestingDepth,
      0,
    ) / functions.length

  const highSmells = smells.filter(
    (smell) => smell.severity === 'high',
  ).length

  const mediumSmells = smells.filter(
    (smell) => smell.severity === 'medium',
  ).length

  const lowSmells = smells.filter(
    (smell) => smell.severity === 'low',
  ).length

  const smellPenalty = Math.min(
    40,
    highSmells * 8 + mediumSmells * 4 + lowSmells * 2,
  )

  const complexityPenalty = Math.min(
    30,
    Math.max(0, averageComplexity - 5) * 5,
  )

  const nestingPenalty = Math.min(
    20,
    Math.max(0, averageNestingDepth - 2) * 5,
  )

  const score = Math.max(
    0,
    Math.round(
      100 -
        smellPenalty -
        complexityPenalty -
        nestingPenalty,
    ),
  )

  return {
    score,
    averageComplexity: Number(averageComplexity.toFixed(2)),
    averageNestingDepth: Number(averageNestingDepth.toFixed(2)),
    totalCodeSmells: smells.length,
  }
}
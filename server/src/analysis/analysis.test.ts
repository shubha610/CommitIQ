import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { calculateLOC } from './locAnalyzer.js'
import { analyzeRepository } from './repositoryAnalyzer.js'

describe('CommitIQ Analysis Engine', () => {
  it('should analyze a simple TypeScript function', () => {
    const sourceFiles = [
      {
        filePath: 'example.ts',
        language: 'TypeScript',
        content: `
function calculate(a: number, b: number) {
  return a + b
}
`,
      },
    ]

    const result = analyzeRepository(sourceFiles)

    assert.equal(result.totalFiles, 1)
    assert.equal(result.totalFunctions, 1)
    assert.equal(result.files[0].functions[0].name, 'calculate')
    assert.equal(
      result.files[0].functions[0].cyclomaticComplexity,
      1,
    )
  })

  it('should detect high complexity', () => {
    const sourceFiles = [
      {
        filePath: 'complex.ts',
        language: 'TypeScript',
        content: `
function check(a: number, b: number, c: number) {
  if (a > 0) {
    if (b > 0) {
      if (c > 0) {
        return true
      }
    }
  }
  return false
}
`,
      },
    ]

    const result = analyzeRepository(sourceFiles)

    assert.equal(
      result.files[0].functions[0].cyclomaticComplexity,
      4,
    )

    assert.equal(
      result.files[0].functions[0].maxNestingDepth,
      3,
    )
  })

  it('should aggregate metrics across multiple files', () => {
    const sourceFiles = [
      {
        filePath: 'first.ts',
        language: 'TypeScript',
        content: 'function first() { return 1 }',
      },
      {
        filePath: 'second.ts',
        language: 'TypeScript',
        content: 'function second() { return 2 }',
      },
    ]

    const result = analyzeRepository(sourceFiles)

    assert.equal(result.totalFiles, 2)
    assert.equal(result.totalFunctions, 2)
    assert.equal(result.files.length, 2)
  })

  it('should return a maintainability score between 0 and 100', () => {
    const sourceFiles = [
      {
        filePath: 'example.ts',
        language: 'TypeScript',
        content: 'function example() { return true }',
      },
    ]

    const result = analyzeRepository(sourceFiles)

    assert.ok(result.maintainability.score >= 0)
    assert.ok(result.maintainability.score <= 100)
  })
})

describe('LOC Analyzer', () => {
  it('should correctly count code, comments and blank lines', () => {
    const source = `function calculate() {
  // This is a comment
  const result = 10
  return result
}`

    const result = calculateLOC(source)

    assert.equal(result.totalLines, 5)
    assert.equal(result.codeLines, 4)
    assert.equal(result.commentLines, 1)
    assert.equal(result.blankLines, 0)
  })

  it('should handle multiline comments', () => {
    const source = `/*
This is a comment
Another comment
*/
const value = 10`

    const result = calculateLOC(source)

    assert.equal(result.codeLines, 1)
    assert.equal(result.commentLines, 4)
    assert.equal(result.blankLines, 0)
  })

  it('should handle inline comments', () => {
    const source = `const value = 10 // inline comment`

    const result = calculateLOC(source)

    assert.equal(result.codeLines, 1)
    assert.equal(result.commentLines, 0)
  })

  it('should handle empty files', () => {
    const result = calculateLOC('')

    assert.equal(result.totalLines, 0)
    assert.equal(result.codeLines, 0)
    assert.equal(result.blankLines, 0)
    assert.equal(result.commentLines, 0)
  })

it('should classify lines containing both code and comments as code lines', () => {
  const source = `
const name = 'Shubha' // Student name

/* This is a
   multiline comment */

console.log(name)
`

  const result = calculateLOC(source)

 assert.equal(result.codeLines, 2)
assert.equal(result.commentLines, 2)
assert.equal(result.blankLines, 3)
assert.equal(result.totalLines, 7)

})
})

describe('AST Parser - Advanced Tests', () => {
  it('should count for and while loops', () => {
    const source = `
function process(items: number[]) {
  for (const item of items) {
    while (item > 0) {
      console.log(item)
    }
  }
}
`
    const result = analyzeRepository([
      {
        filePath: 'loops.ts',
        language: 'TypeScript',
        content: source,
      },
    ])

    assert.equal(
      result.files[0].functions[0].cyclomaticComplexity,
      3,
    )

    assert.equal(
      result.files[0].functions[0].maxNestingDepth,
      2,
    )
  })

  it('should count switch cases', () => {
    const source = `
function getDay(day: number) {
  switch (day) {
    case 1:
      return 'Monday'
    case 2:
      return 'Tuesday'
    default:
      return 'Other'
  }
}
`
    const result = analyzeRepository([
      {
        filePath: 'switch.ts',
        language: 'TypeScript',
        content: source,
      },
    ])

    assert.equal(
      result.files[0].functions[0].cyclomaticComplexity,
      3,
    )
  })

  it('should count ternary operators', () => {
    const source = `
function checkAge(age: number) {
  return age >= 18 ? 'Adult' : 'Minor'
}
`
    const result = analyzeRepository([
      {
        filePath: 'ternary.ts',
        language: 'TypeScript',
        content: source,
      },
    ])

    assert.equal(
      result.files[0].functions[0].cyclomaticComplexity,
      2,
    )
  })

  it('should count logical operators', () => {
    const source = `
function validate(a: boolean, b: boolean, c: boolean, d: boolean) {
  return a && b || c ?? d
}
`
    const result = analyzeRepository([
      {
        filePath: 'logical.ts',
        language: 'TypeScript',
        content: source,
      },
    ])

    assert.equal(
      result.files[0].functions[0].cyclomaticComplexity,
      4,
    )
  })

  it('should not include nested function decisions in outer complexity', () => {
    const source = `
function outer() {
  function inner() {
    if (true) {
      return true
    }
  }

  return inner()
}
`
    const result = analyzeRepository([
      {
        filePath: 'nested.ts',
        language: 'TypeScript',
        content: source,
      },
    ])

    assert.equal(result.totalFunctions, 2)

    assert.equal(
      result.files[0].functions[0].cyclomaticComplexity,
      1,
    )

    assert.equal(
      result.files[0].functions[1].cyclomaticComplexity,
      2,
    )
  })

  it('should detect arrow functions', () => {
    const source = `
const calculate = (a: number, b: number) => {
  if (a > b) {
    return a
  }

  return b
}
`
    const result = analyzeRepository([
      {
        filePath: 'arrow.ts',
        language: 'TypeScript',
        content: source,
      },
    ])

    assert.equal(result.totalFunctions, 1)
    assert.equal(result.files[0].functions[0].name, 'calculate')
    assert.equal(
      result.files[0].functions[0].cyclomaticComplexity,
      2,
    )
  })
  it('should detect getters and setters', () => {
  const source = `
class Student {
  get name() {
    return 'Shubha'
  }

  set name(value: string) {
    console.log(value)
  }
}
`

  const result = analyzeRepository([
    {
      filePath: 'student.ts',
      language: 'TypeScript',
      content: source,
    },
  ])

  assert.equal(result.totalFunctions, 2)

  assert.equal(
    result.files[0].functions.some(
      (fn) => fn.name === 'name',
    ),
    true,
  )
})

it('should count only implemented function overloads', () => {
  const source = `
function calculate(value: number): number
function calculate(value: string): string

function calculate(value: number | string) {
  return value
}
`

  const result = analyzeRepository([
    {
      filePath: 'overload.ts',
      language: 'TypeScript',
      content: source,
    },
  ])

  assert.equal(result.totalFunctions, 1)

 it('should not increase nesting depth for sequential conditions', () => {
  const source = `
function check(a: boolean, b: boolean) {
  if (a) {
    console.log('First')
  }

  if (b) {
    console.log('Second')
  }
}
`

  const result = analyzeRepository([
    {
      filePath: 'sequential.ts',
      language: 'TypeScript',
      content: source,
    },
  ])

  assert.equal(
    result.files[0].functions[0].maxNestingDepth,
    1,
  )
})

it('should calculate nested condition depth correctly', () => {
  const source = `
function check(a: boolean, b: boolean, c: boolean) {
  if (a) {
    if (b) {
      if (c) {
        console.log('Nested')
      }
    }
  }
}
`

  const result = analyzeRepository([
    {
      filePath: 'nested.ts',
      language: 'TypeScript',
      content: source,
    },
  ])

  assert.equal(
    result.files[0].functions[0].maxNestingDepth,
    3,
  )
})

})
})

describe('Code Smell Detection', () => {
  it('should detect long functions', () => {
    const source = `
function longFunction() {
${Array(55).fill('  console.log("Hello")').join('\n')}
}
`
    const result = analyzeRepository([
      {
        filePath: 'long.ts',
        language: 'TypeScript',
        content: source,
      },
    ])

    assert.ok(
      result.codeSmells.some(
        (smell) => smell.type === 'Long Function',
      ),
    )
  })

  it('should detect too many parameters', () => {
    const source = `
function calculate(a, b, c, d, e, f) {
  return a + b + c + d + e + f
}
`
    const result = analyzeRepository([
      {
        filePath: 'parameters.ts',
        language: 'TypeScript',
        content: source,
      },
    ])

    assert.ok(
      result.codeSmells.some(
        (smell) => smell.type === 'Too Many Parameters',
      ),
    )
  })

  it('should detect high complexity', () => {
  const source = `
function complex(a, b, c, d, e, f, g, h, i, j) {
  if (a) return true
  if (b) return true
  if (c) return true
  if (d) return true
  if (e) return true
  if (f) return true
  if (g) return true
  if (h) return true
  if (i) return true
  if (j) return true
  return false
}
`

  const result = analyzeRepository([
    {
      filePath: 'complex.ts',
      language: 'TypeScript',
      content: source,
    },
  ])

  assert.ok(
    result.codeSmells.some(
      (smell) => smell.type === 'High Complexity',
    ),
  )
})

  it('should detect deep nesting', () => {
    const source = `
function deeplyNested() {
  if (true) {
    if (true) {
      if (true) {
        if (true) {
          if (true) {
            return true
          }
        }
      }
    }
  }
}
`
    const result = analyzeRepository([
      {
        filePath: 'nested.ts',
        language: 'TypeScript',
        content: source,
      },
    ])

    assert.ok(
      result.codeSmells.some(
        (smell) => smell.type === 'Deep Nesting',
      ),
    )
  })
})

describe('Maintainability Analyzer', () => {
  it('should give simple code a high maintainability score', () => {
    const sourceFiles = [
      {
        filePath: 'simple.ts',
        language: 'TypeScript',
        content: `
function add(a: number, b: number) {
  return a + b
}
`,
      },
    ]

    const result = analyzeRepository(sourceFiles)

    assert.equal(result.maintainability.score, 100)
    assert.equal(result.maintainability.averageComplexity, 1)
    assert.equal(result.maintainability.averageNestingDepth, 0)
  })

  it('should give complex code a lower maintainability score', () => {
    const sourceFiles = [
      {
        filePath: 'complex.ts',
        language: 'TypeScript',
        content: `
function complex(a, b, c, d, e, f, g, h, i, j) {
  if (a) return true
  if (b) return true
  if (c) return true
  if (d) return true
  if (e) return true
  if (f) return true
  if (g) return true
  if (h) return true
  if (i) return true
  if (j) return true
  return false
}
`,
      },
    ]

    const result = analyzeRepository(sourceFiles)

    assert.ok(result.maintainability.score < 100)
    assert.ok(result.maintainability.totalCodeSmells > 0)
  })

  it('should handle repositories without functions', () => {
    const sourceFiles = [
      {
        filePath: 'constants.ts',
        language: 'TypeScript',
        content: `
const APP_NAME = 'CommitIQ'
const VERSION = '1.0'
`,
      },
    ]

    const result = analyzeRepository(sourceFiles)

    assert.equal(result.totalFunctions, 0)
    assert.equal(result.maintainability.score, 100)
    assert.equal(result.maintainability.averageComplexity, 0)
    assert.equal(result.maintainability.averageNestingDepth, 0)
  })

  it('should never produce a score outside 0 to 100', () => {
    const source = `
function extremelyComplex(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,t) {
  if(a) {
    if(b) {
      if(c) {
        if(d) {
          if(e) {
            if(f) {
              if(g) {
                if(h) {
                  if(i) {
                    if(j) {
                      return true
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  return false
}
`

    const result = analyzeRepository([
      {
        filePath: 'extreme.ts',
        language: 'TypeScript',
        content: source,
      },
    ])

    assert.ok(result.maintainability.score >= 0)
    assert.ok(result.maintainability.score <= 100)
  })
})
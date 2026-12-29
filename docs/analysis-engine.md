# CommitIQ — Static Code Analysis Engine

## 1. Overview

CommitIQ includes a static code analysis engine that examines source code without executing it.

The engine currently supports JavaScript and TypeScript files.

Its purpose is to identify code structure, calculate software complexity metrics, detect potential code smells and estimate code maintainability.

The analysis results are stored in PostgreSQL and can be retrieved through the analysis history APIs.

## 2. Abstract Syntax Tree (AST) Parsing

CommitIQ uses the TypeScript Compiler API to parse JavaScript and TypeScript source files into Abstract Syntax Trees.

An Abstract Syntax Tree represents source code as a structured hierarchy of nodes.

The AST parser traverses these nodes to identify:

- Function declarations
- Methods
- Constructors
- Arrow functions
- Function expressions
- Getters and setters
- Classes

For each implemented function, the engine records its name, starting line, ending line, parameter count, cyclomatic complexity and maximum nesting depth.

AST parsing provides a more structured approach to code analysis than relying entirely on regular expressions.

## 3. Code Metrics

### 3.1 Lines of Code (LOC)

The LOC analyzer distinguishes between:

- Total lines
- Code lines
- Blank lines
- Comment lines

Lines containing both executable code and inline comments are classified as code lines.

### 3.2 Cyclomatic Complexity

Cyclomatic complexity estimates the number of independent execution paths through a function.

CommitIQ starts with a complexity value of 1 and increments it for supported decision points, including:

- if statements
- Loops
- Additional switch cases
- Catch clauses
- Ternary expressions
- Logical AND, OR and nullish-coalescing operators

Nested functions are excluded from the complexity calculation of their enclosing functions.

### 3.3 Maximum Nesting Depth

Nesting depth measures how deeply control structures are nested inside a function.

The engine considers structures such as conditional statements, loops, switch statements and try blocks.

Deeper nesting can make code harder to understand and maintain.

### 3.4 File-Level and Repository-Level Metrics

The engine aggregates individual file metrics to calculate repository-level information, including:

- Total analysed files
- Total lines of code
- Total functions
- Total classes
- Code smells
- Average complexity
- Average nesting depth

## 4. Code Smell Detection

CommitIQ currently detects four categories of potential code smells.

| Code smell | Detection threshold |
|---|---|
| Long Function | More than 50 lines |
| Too Many Parameters | More than 5 parameters |
| High Complexity | Complexity greater than 10 |
| Deep Nesting | Nesting depth greater than 4 |

Severity is assigned according to the configured thresholds in the smell detector.

These findings are intended to highlight potential refactoring opportunities rather than automatically prove that code is defective.

## 5. Maintainability Score

CommitIQ calculates a custom maintainability score ranging from 0 to 100.

The score is calculated using three penalty categories:

**Code smell penalty**

- High severity: 8 points
- Medium severity: 4 points
- Low severity: 2 points
- Maximum penalty: 40 points

**Complexity penalty**

- No penalty when average complexity is 5 or below.
- Above 5, the penalty increases by 5 points per additional complexity unit.
- Maximum penalty: 30 points.

**Nesting penalty**

- No penalty when average nesting depth is 2 or below.
- Above 2, the penalty increases by 5 points per additional nesting level.
- Maximum penalty: 20 points.

The final formula is:

Maintainability Score = MAX(0, ROUND(100 - Total Penalties))

The score is a project-specific heuristic developed for CommitIQ. It is not a standardized industry maintainability measurement.

If no functions are detected, the engine returns a default maintainability score of 100, with average complexity and nesting depth set to zero.

## 6. Current Limitations

The current analysis engine has the following limitations:

- Static analysis is currently implemented for JavaScript and TypeScript.
- Other extracted programming languages are not yet analysed by the AST engine.
- The maintainability score is a custom heuristic and should not be interpreted as an industry-standard rating.
- Code smell detection uses threshold-based rules and does not understand every contextual reason behind a coding decision.
- The engine does not execute source code or perform runtime analysis.
- Advanced architectural and dependency analysis is outside the current Version 1 scope.

## 7. Analysis Result Storage

After processing a repository, CommitIQ stores the analysis results in the PostgreSQL `analysis_runs` table.

The stored information includes:

- Repository ID
- Analysis status
- Commit SHA
- Analysis results in JSONB format
- Creation timestamp

The application provides APIs to retrieve previous analysis runs and the latest analysis for a repository.

This allows users to inspect historical analysis results.
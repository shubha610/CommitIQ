# Git History Analysis

## Overview

CommitIQ includes a Git history analysis module that extracts basic
repository activity insights from Git commit history.

The analysis runs after a repository is cloned or refreshed.

## Metrics Analyzed

### 1. Total Commits

Counts the commits available in the locally retrieved Git history.

CommitIQ retrieves up to the latest 100 commits to keep repository
processing manageable.

For repositories with more than 100 commits, this metric represents
the retrieved history window rather than the repository's entire
lifetime history.

### 2. Recent Commit Activity

Counts commits made within the last 30 days.

### 3. Daily Commit Activity

Groups commits by their commit date and reports the number of
commits made on each date.

### 4. Frequently Modified Files

Identifies files that appear most frequently in commit history.

The changes value represents the number of commits in which a
file appeared, not the number of individual lines changed.

The top 10 files are returned.

## Implementation

The Git history analyzer uses Node.js child processes to execute
Git commands.

It retrieves commit dates and modified file paths using:

- `git log`
- `--format=COMMIT_DATE:%ad`
- `--date=short`
- `--name-only`

The results are aggregated using JavaScript Maps.

## Data Storage

Git history metrics are stored in PostgreSQL as part of the
analysis results in the `analysis_runs` table.

Each analysis run stores its own Git history snapshot.

## Current Limitations

- Only the latest 100 commits are retrieved.
- Daily activity includes dates with commits only.
- File modification frequency counts commits, not line changes.
- Advanced branch comparisons and contributor analytics are
  outside the current V1 scope.
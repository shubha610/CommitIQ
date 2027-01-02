import { useEffect, useState } from 'react'

import './CodeAnalysis.css'

import { useAuth } from '../context/AuthContext'

import { getRepositories } from '../services/repositoryApi'
import type { Repository } from '../services/repositoryApi'

import {
  getAnalysisHistory,
  processRepository,
} from '../services/analysisApi'

import type { AnalysisRun } from '../services/analysisApi'

function CodeAnalysis() {
  const { token } = useAuth()

  const [repositories, setRepositories] = useState<Repository[]>([])
  const [selectedRepositoryId, setSelectedRepositoryId] = useState('')

  const [analyses, setAnalyses] = useState<AnalysisRun[]>([])

  const [loading, setLoading] = useState(true)
  const [analysisLoading, setAnalysisLoading] = useState(false)

  const [processing, setProcessing] = useState(false)

  const [error, setError] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  // Fetch connected repositories
  useEffect(() => {
    let cancelled = false

    const fetchRepositories = async () => {
      if (!token) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)

        const result = await getRepositories(token)

        if (!cancelled) {
          setRepositories(result)

          if (result.length > 0) {
            setSelectedRepositoryId(result[0].id)
          }
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : 'Failed to load repositories.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchRepositories()

    return () => {
      cancelled = true
    }
  }, [token])

  // Fetch analysis history when repository changes
  useEffect(() => {
    let cancelled = false

    const fetchAnalysis = async () => {
      if (!token || !selectedRepositoryId) {
        setAnalyses([])
        return
      }

      try {
        setAnalysisLoading(true)
        setError('')
        setActionMessage('')

        const result = await getAnalysisHistory(
          selectedRepositoryId,
          token,
        )

        if (!cancelled) {
          setAnalyses(result.analyses)
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : 'Failed to fetch analysis.',
          )
        }
      } finally {
        if (!cancelled) {
          setAnalysisLoading(false)
        }
      }
    }

    fetchAnalysis()

    return () => {
      cancelled = true
    }
  }, [selectedRepositoryId, token])

  const selectedRepository = repositories.find(
    (repository) => repository.id === selectedRepositoryId,
  )

  const latestAnalysis = analyses.find(
    (analysis) => analysis.status === 'completed',
  )

  const metrics = latestAnalysis?.results.analysis
  const gitHistory = latestAnalysis?.results.gitHistory

  // Trigger fresh repository analysis
  const handleAnalyze = async () => {
    if (!token || !selectedRepositoryId) return

    try {
      setProcessing(true)
      setError('')
      setActionMessage('')

      await processRepository(selectedRepositoryId, token)

      const result = await getAnalysisHistory(
        selectedRepositoryId,
        token,
      )

      setAnalyses(result.analyses)

      setActionMessage('Repository analyzed successfully!')
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Failed to analyze repository.',
      )
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <section className="dashboard-content">
        <p>Loading repositories...</p>
      </section>
    )
  }

  return (
    <section className="dashboard-content code-analysis-page">

      <div className="page-heading">
        <h2>Code Analysis</h2>

        <p>
          Explore code quality, maintainability and repository insights.
        </p>
      </div>

      {/* Repository selector */}

      <div className="analysis-selector-card">

        <div>
          <h3>Select Repository</h3>

          <p>
            Choose a connected repository to view its analysis.
          </p>
        </div>

        {repositories.length > 0 ? (
          <select
            value={selectedRepositoryId}
            onChange={(event) =>
              setSelectedRepositoryId(event.target.value)
            }
          >
            {repositories.map((repository) => (
              <option
                key={repository.id}
                value={repository.id}
              >
                {repository.owner}/{repository.name}
              </option>
            ))}
          </select>
        ) : (
          <p>
            No repositories found. Connect a repository first.
          </p>
        )}

      </div>

      {error && (
        <p className="analysis-error">{error}</p>
      )}

      {selectedRepository && (
        <div className="selected-repository-heading">

          <div>
            <h3>
              {selectedRepository.owner}/{selectedRepository.name}
            </h3>

            <p>
              Branch: {selectedRepository.default_branch}
            </p>
          </div>

          <button
            className="analyze-button"
            onClick={handleAnalyze}
            disabled={processing || analysisLoading}
          >
            {processing
              ? 'Analyzing...'
              : 'Analyze Repository'}
          </button>

        </div>
      )}

      {actionMessage && (
        <p className="analysis-success">
          {actionMessage}
        </p>
      )}

      {analysisLoading && (
        <p>Loading analysis results...</p>
      )}

      {!analysisLoading && selectedRepository && !latestAnalysis && (
        <div className="no-analysis-card">
          <h3>No Analysis Available</h3>

          <p>
            This repository has not been analyzed yet.
            Run an analysis to discover its code quality metrics.
          </p>
        </div>
      )}

      {/* Latest analysis metrics */}

      {!analysisLoading && metrics && (
        <>

          <h3 className="analysis-section-title">
            Analysis Overview
          </h3>

          <div className="stats-grid">

            <div className="stat-card">
              <h4>Files Analyzed</h4>
              <p>{metrics.analyzedFiles}</p>
            </div>

            <div className="stat-card">
              <h4>Total Functions</h4>
              <p>{metrics.totalFunctions}</p>
            </div>

            <div className="stat-card">
              <h4>Total Classes</h4>
              <p>{metrics.totalClasses}</p>
            </div>

            <div className="stat-card">
              <h4>Maintainability</h4>
              <p>{metrics.maintainability.score}/100</p>
            </div>

            <div className="stat-card">
              <h4>Average Complexity</h4>
              <p>
                {metrics.maintainability.averageComplexity}
              </p>
            </div>

            <div className="stat-card">
              <h4>Code Smells</h4>
              <p>
                {metrics.maintainability.totalCodeSmells}
              </p>
            </div>

          </div>

          {/* Code smells */}

          <h3 className="analysis-section-title">
            Detected Code Smells
          </h3>

          {metrics.codeSmells.length === 0 ? (
            <div className="no-analysis-card">
              No code smells detected.
            </div>
          ) : (
            <div className="code-smell-list">

              {metrics.codeSmells.map((smell, index) => (
                <div
                  className="code-smell-item"
                  key={`${smell.filePath}-${smell.line}-${index}`}
                >

                  <div className="smell-heading">
                    <h4>{smell.type}</h4>

                    <span
                      className={`severity-badge ${smell.severity}`}
                    >
                      {smell.severity.toUpperCase()}
                    </span>
                  </div>

                  <p>{smell.message}</p>

                  <small>
                    {smell.filePath} · Line {smell.line}
                  </small>

                </div>
              ))}

            </div>
          )}

          {/* Git history */}

          {gitHistory && (
            <>
              <h3 className="analysis-section-title">
                Git History
              </h3>

              <div className="stats-grid">

                <div className="stat-card">
                  <h4>Total Commits</h4>
                  <p>{gitHistory.totalCommits}</p>
                </div>

                <div className="stat-card">
                  <h4>Commits in Last 30 Days</h4>
                  <p>{gitHistory.commitsLast30Days}</p>
                </div>

              </div>

              <h4 className="analysis-subheading">
                Frequently Modified Files
              </h4>

              {gitHistory.frequentlyModifiedFiles.length === 0 ? (
                <p>No file activity available.</p>
              ) : (
                <div className="modified-files-list">

                  {gitHistory.frequentlyModifiedFiles.map((file) => (
                    <div
                      className="modified-file-item"
                      key={file.filePath}
                    >
                      <span>{file.filePath}</span>

                      <span>{file.changes} commits</span>
                    </div>
                  ))}

                </div>
              )}
            </>
          )}

        </>
      )}

      {/* Analysis history */}

      {selectedRepository && (
        <>
          <h3 className="analysis-section-title">
            Analysis History
          </h3>

          {analyses.length === 0 ? (
            <div className="no-analysis-card">
              No previous analysis runs found.
            </div>
          ) : (
            <div className="analysis-history-list">

              {analyses.map((analysis) => (
                <div
                  className="analysis-history-item"
                  key={analysis.id}
                >

                  <div>
                    <span
                      className={`history-status ${analysis.status}`}
                    >
                      {analysis.status.toUpperCase()}
                    </span>

                    <p>
                      {new Date(
                        analysis.created_at,
                      ).toLocaleString()}
                    </p>
                  </div>

                  <small>
                    Commit: {analysis.commit_sha || 'Unavailable'}
                  </small>

                </div>
              ))}

            </div>
          )}
        </>
      )}

    </section>
  )
}

export default CodeAnalysis
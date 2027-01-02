import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import './RepositoryDetails.css'
import { useAuth } from '../context/AuthContext'

import { getRepositories } from '../services/repositoryApi'
import type { Repository } from '../services/repositoryApi'

import {
  getAnalysisHistory,
  processRepository,
} from '../services/analysisApi'
import type { AnalysisRun } from '../services/analysisApi'

function RepositoryDetails() {
  const { id } = useParams()
  const { token } = useAuth()

  const [repository, setRepository] = useState<Repository | null>(null)
  const [analyses, setAnalyses] = useState<AnalysisRun[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [processing, setProcessing] = useState(false)
const [actionError, setActionError] = useState('')
const [actionMessage, setActionMessage] = useState('')

  useEffect(() => {
    let cancelled = false

    const fetchRepositoryDetails = async () => {
      if (!token || !id) {
        setError('Repository information is unavailable.')
        setLoading(false)
        return
      }

      try {
        const [repositories, history] = await Promise.all([
          getRepositories(token),
          getAnalysisHistory(id, token),
        ])

        const selectedRepository = repositories.find(
          (item) => item.id === id,
        )

        if (!selectedRepository) {
          throw new Error('Repository not found.')
        }

        if (!cancelled) {
          setRepository(selectedRepository)
          setAnalyses(history.analyses)
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : 'Failed to load repository details.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchRepositoryDetails()

    return () => {
      cancelled = true
    }
  }, [id, token])

  if (loading) {
    return <section className="dashboard-content">Loading repository...</section>
  }

  if (error || !repository) {
    return (
      <section className="dashboard-content">
        <p>{error || 'Repository not found.'}</p>
        <Link to="/">Back to Dashboard</Link>
      </section>
    )
  }

  const latestAnalysis = analyses.find(
    (analysis) => analysis.status === 'completed',
  )

  const metrics = latestAnalysis?.results.analysis
  const gitHistory = latestAnalysis?.results.gitHistory

  const handleAnalyzeRepository = async () => {
  if (!token || !id) return

  try {
    setProcessing(true)
    setActionError('')
    setActionMessage('')

    await processRepository(id, token)

    const history = await getAnalysisHistory(id, token)

    setAnalyses(history.analyses)
    setActionMessage('Repository analyzed successfully!')
  } catch (error) {
    setActionError(
      error instanceof Error
        ? error.message
        : 'Failed to analyze repository.',
    )
  } finally {
    setProcessing(false)
  }
}

  return (
    <section className="dashboard-content repository-details">
     <Link to="/" className="back-link">
  ← Back to Dashboard
</Link>

      <div className="page-heading">
        <h2>
          {repository.owner}/{repository.name}
        </h2>

        <p>
          Repository analysis and codebase insights.
        </p>

        <a
        className="github-link"
          href={repository.github_url}
          target="_blank"
          rel="noopener noreferrer"
        >
          View on GitHub ↗
        </a>
      </div>

      <div className="analysis-actions">
  <button
    onClick={handleAnalyzeRepository}
    disabled={processing}
  >
    {processing ? 'Analyzing Repository...' : 'Analyze Repository'}
  </button>

 {actionError && (
  <p className="error-message">{actionError}</p>
)}

{actionMessage && (
  <p className="success-message">{actionMessage}</p>
)}
</div>

      {!latestAnalysis && (
        <p>
          No completed analysis is available for this repository yet.
        </p>
      )}

      {metrics && (
        <>
          <h3>Latest Analysis</h3>

          <div className="stats-grid">
            <div className="stat-card">
              <h4>Files Analyzed</h4>
              <p>{metrics.analyzedFiles}</p>
            </div>

            <div className="stat-card">
              <h4>Functions</h4>
              <p>{metrics.totalFunctions}</p>
            </div>

            <div className="stat-card">
              <h4>Classes</h4>
              <p>{metrics.totalClasses}</p>
            </div>

            <div className="stat-card">
              <h4>Maintainability</h4>
              <p>{metrics.maintainability.score}/100</p>
            </div>
          </div>

          <h3>Code Smells</h3>

          {metrics.codeSmells.length === 0 ? (
            <p>No code smells detected.</p>
          ) : (
            <div className="analysis-list">
              {metrics.codeSmells.map((smell, index) => (
                <div key={`${smell.filePath}-${smell.line}-${index}`}>
                  <h4>{smell.type}</h4>
                  <p>{smell.message}</p>
                  <small>
                    {smell.filePath} · Line {smell.line} ·{' '}
                    {smell.severity} severity
                  </small>
                </div>
              ))}
            </div>
          )}

          {gitHistory && (
            <>
              <h3>Git History</h3>

              <div className="stats-grid">
                <div className="stat-card">
                  <h4>Total Commits</h4>
                  <p>{gitHistory.totalCommits}</p>
                </div>

                <div className="stat-card">
                  <h4>Last 30 Days</h4>
                  <p>{gitHistory.commitsLast30Days}</p>
                </div>
              </div>

              <h4>Frequently Modified Files</h4>

              {gitHistory.frequentlyModifiedFiles.length === 0 ? (
                <p>No file activity available.</p>
              ) : (
                gitHistory.frequentlyModifiedFiles.map((file) => (
  <div className="file-activity" key={file.filePath}>
    <span>{file.filePath}</span>
    <span>{file.changes} commits</span>
  </div>
))
              )}
            </>
          )}
        </>
      )}

      <h3>Analysis History</h3>

      {analyses.length === 0 ? (
        <p>No analysis history available.</p>
      ) : (
        <div className="analysis-list">
          {analyses.map((analysis) => (
            <div key={analysis.id} className="history-item">
              <h4>
                {analysis.status.toUpperCase()}
              </h4>

              <p>
                {new Date(analysis.created_at).toLocaleString()}
              </p>

              <small>
                Commit: {analysis.commit_sha || 'Unavailable'}
              </small>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default RepositoryDetails
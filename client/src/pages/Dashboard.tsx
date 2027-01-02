import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import StatCard from '../components/common/StatCard'
import RepositoryForm from '../components/repository/RepositoryForm'

import { getRepositories } from '../services/repositoryApi'
import type { Repository } from '../services/repositoryApi'

import { getLatestAnalysis } from '../services/analysisApi'
import type { AnalysisRun } from '../services/analysisApi'

import { useAuth } from '../context/AuthContext'

import './Dashboard.css'

function Dashboard() {
  const { token } = useAuth()

  const [repositories, setRepositories] = useState<Repository[]>([])
  const [analyses, setAnalyses] = useState<AnalysisRun[]>([])

  const [loading, setLoading] = useState(true)
  const [analysisLoading, setAnalysisLoading] = useState(false)

  const [error, setError] = useState('')
  const [analysisError, setAnalysisError] = useState('')

  // Fetch repositories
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
          setError('')
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : 'Failed to fetch repositories',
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

  // Fetch latest analysis for each repository
  useEffect(() => {
    let cancelled = false

    const fetchAnalyses = async () => {
      if (!token || repositories.length === 0) {
        setAnalyses([])
        setAnalysisLoading(false)
        return
      }

      try {
        setAnalysisLoading(true)
        setAnalysisError('')

        const results = await Promise.all(
          repositories.map((repository) =>
            getLatestAnalysis(repository.id, token),
          ),
        )

        if (!cancelled) {
          setAnalyses(
            results.filter(
              (result): result is AnalysisRun =>
                result !== null && result.status === 'completed',
            ),
          )
        }
      } catch (error) {
        if (!cancelled) {
          setAnalysisError(
            error instanceof Error
              ? error.message
              : 'Failed to fetch analysis data',
          )
        }
      } finally {
        if (!cancelled) {
          setAnalysisLoading(false)
        }
      }
    }

    fetchAnalyses()

    return () => {
      cancelled = true
    }
  }, [repositories, token])

  // Update repository list after adding a repository
  const handleRepositoryAdded = (repository: Repository) => {
    setRepositories((previousRepositories) => [
      repository,
      ...previousRepositories,
    ])
  }

  // Calculate dashboard statistics
  const totalFilesAnalyzed = analyses.reduce(
    (total, run) =>
      total + run.results.analysis.analyzedFiles,
    0,
  )

  const totalFunctions = analyses.reduce(
    (total, run) =>
      total + run.results.analysis.totalFunctions,
    0,
  )

  const weightedComplexity = analyses.reduce(
    (total, run) =>
      total +
      run.results.analysis.maintainability.averageComplexity *
        run.results.analysis.totalFunctions,
    0,
  )

  const averageComplexity =
    totalFunctions > 0
      ? (weightedComplexity / totalFunctions).toFixed(2)
      : '—'

  const averageMaintainability =
    analyses.length > 0
      ? Math.round(
          analyses.reduce(
            (total, run) =>
              total +
              run.results.analysis.maintainability.score,
            0,
          ) / analyses.length,
        )
      : '—'

  const dashboardStats = [
    {
      id: 1,
      title: 'Repositories',
      value: repositories.length.toString(),
      description: 'Connected repositories',
    },
    {
      id: 2,
      title: 'Files Analyzed',
      value: totalFilesAnalyzed.toString(),
      description: 'Across analyzed repositories',
    },
    {
      id: 3,
      title: 'Average Complexity',
      value: averageComplexity,
      description: 'Across analyzed functions',
    },
    {
      id: 4,
      title: 'Maintainability Score',
      value:
        averageMaintainability === '—'
          ? '—'
          : `${averageMaintainability}/100`,
      description: 'Average codebase health',
    },
  ]

  return (
    <section className="dashboard-content">

      {/* Welcome section */}
      <div className="page-heading">
        <h2>Welcome to CommitIQ 👋</h2>
        <p>
          Your codebase intelligence and maintainability
          workspace starts here.
        </p>
      </div>

      {/* Dashboard statistics */}
      <div className="stats-grid" id="code-analysis">
        {dashboardStats.map((stat) => (
          <StatCard
            key={stat.id}
            title={stat.title}
            value={
              loading || analysisLoading ? '...' : stat.value
            }
            description={stat.description}
          />
        ))}
      </div>

      {/* Add repository */}
      <RepositoryForm
        onRepositoryAdded={handleRepositoryAdded}
      />

      {/* Recently connected repositories */}
      <div className="repository-list" id="repositories">

        <div className="repository-list-header">
          <div>
            <h3>Recently Connected Repositories</h3>
            <p>Your latest connected codebases.</p>
          </div>

          <Link to="/repositories" className="view-all-link">
            View All →
          </Link>
        </div>

        {loading && <p>Loading repositories...</p>}

        {error && (
          <p className="repository-error">{error}</p>
        )}

        {analysisError && (
          <p className="repository-error">{analysisError}</p>
        )}

        {!loading && !error && repositories.length === 0 && (
          <div className="empty-repositories">
            <p>
              No repositories connected yet. Add your first
              GitHub repository above!
            </p>
          </div>
        )}

        {!loading && !error && repositories.length > 0 && (
          <div className="repository-table">

            <div className="repository-table-header">
              <span>Repository</span>
              <span>Branch</span>
              <span>Status</span>
              <span>Action</span>
            </div>

            {repositories.slice(0, 4).map((repository) => {
              const hasAnalysis = analyses.some(
                (run) =>
                  run.repository_id === repository.id,
              )

              return (
                <div
                  className="repository-row"
                  key={repository.id}
                >
                  <div className="repository-name">
                    <span className="repository-small-icon">
                      ◈
                    </span>

                    <div>
                      <span className="repository-name-title">
                        {repository.name}
                      </span>

                      <span className="repository-owner">
                        {repository.owner}/{repository.name}
                      </span>
                    </div>
                  </div>

                  <span className="repository-branch-text">
                    {repository.default_branch}
                  </span>

                  <span
                    className={`table-status ${
                      hasAnalysis ? 'completed' : 'pending'
                    }`}
                  >
                    <span className="status-dot"></span>

                    {hasAnalysis
                      ? 'Analysed'
                      : 'Not analysed'}
                  </span>

                  <Link
                    to={`/repositories/${repository.id}`}
                    className="table-view-link"
                  >
                    View →
                  </Link>
                </div>
              )
            })}

          </div>
        )}

      </div>
    </section>
  )
}

export default Dashboard
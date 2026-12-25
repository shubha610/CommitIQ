import { useEffect, useState } from 'react'

import StatCard from '../components/common/StatCard'
import RepositoryForm from '../components/repository/RepositoryForm'

import { dashboardStats } from '../data/dashboardData'
import { getRepositories } from '../services/repositoryApi'

import type { Repository } from '../services/repositoryApi'

import { useAuth } from '../context/AuthContext'

function Dashboard() {
  const { token } = useAuth()

  const [repositories, setRepositories] = useState<Repository[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchRepositories = async () => {
      if (!token) {
        setLoading(false)
        return
      }

      try {
        const result = await getRepositories(token)
        setRepositories(result)
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : 'Failed to fetch repositories',
        )
      } finally {
        setLoading(false)
      }
    }

    fetchRepositories()
  }, [token])

  const handleRepositoryAdded = (repository: Repository) => {
    setRepositories((previousRepositories) => [
      repository,
      ...previousRepositories,
    ])
  }

  return (
    <section className="dashboard-content">
      <div className="page-heading">
        <h2>Welcome to CommitIQ 👋</h2>
        <p>
          Your codebase intelligence and maintainability
          workspace starts here.
        </p>
      </div>

      <div className="stats-grid">
        {dashboardStats.map((stat) => (
          <StatCard
            key={stat.id}
            title={stat.title}
            value={stat.value}
            description={stat.description}
          />
        ))}
      </div>

      <RepositoryForm
        onRepositoryAdded={handleRepositoryAdded}
      />

      <div className="repository-list">
        <h3>Your Repositories</h3>

        {loading && <p>Loading repositories...</p>}

        {error && <p>{error}</p>}

        {!loading && !error && repositories.length === 0 && (
          <p>
            No repositories added yet. Add your first GitHub
            repository above!
          </p>
        )}

        {!loading && repositories.length > 0 && (
          <div>
            {repositories.map((repository) => (
              <div key={repository.id}>
                <h4>
                  {repository.owner}/{repository.name}
                </h4>

                <a
                  href={repository.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View on GitHub
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default Dashboard
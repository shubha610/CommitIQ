import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'
import { getRepositories } from '../services/repositoryApi'
import type { Repository } from '../services/repositoryApi'

import './Repositories.css'

function Repositories() {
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

  return (
    <section className="dashboard-content repositories-page">
      <div className="page-heading">
        <h2>Your Repositories</h2>
        <p>
          Manage your connected GitHub repositories and explore
          their codebase insights.
        </p>
      </div>

      <div className="repositories-summary">
        <h3>Connected Repositories</h3>
        <span>{repositories.length} repositories</span>
      </div>

      {loading && <p>Loading repositories...</p>}

      {error && <p className="repository-error">{error}</p>}

      {!loading && !error && repositories.length === 0 && (
        <p>
          No repositories connected yet. Add one from your Dashboard.
        </p>
      )}

      {!loading && !error && repositories.length > 0 && (
        <div className="repositories-grid">
          {repositories.map((repository) => (
            <article className="repository-card" key={repository.id}>
              <div className="repository-card-header">
                <div>
                  <h3>
                    {repository.owner}/{repository.name}
                  </h3>
                  <p>
                    {repository.description ||
                      'No repository description available.'}
                  </p>
                </div>
                <span className="repository-branch">
                  {repository.default_branch}
                </span>
              </div>

              <div className="repository-card-footer">
                <a
                  href={repository.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View on GitHub ↗
                </a>

                <Link to={`/repositories/${repository.id}`}>
                  View Details →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default Repositories
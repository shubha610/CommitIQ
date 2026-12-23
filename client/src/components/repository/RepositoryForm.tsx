import { useState } from 'react'
import './RepositoryForm.css'

function RepositoryForm() {
  const [repositoryUrl, setRepositoryUrl] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [repository, setRepository] = useState<{
    owner: string
    repo: string
    repositoryUrl: string
  } | null>(null)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setLoading(true)
    setMessage('')
    setRepository(null)

    try {
      const response = await fetch(
        'http://localhost:5000/api/repositories',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ repositoryUrl }),
        },
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message)
      }

      setRepository(result.data)
      setMessage(result.message)
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Something went wrong',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="repository-form">
      <div>
        <h3>Analyze a Repository</h3>
        <p>Enter a GitHub repository URL to get started.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="repository-input-group">
          <input
            type="text"
            placeholder="https://github.com/username/repository"
            value={repositoryUrl}
            onChange={(event) => setRepositoryUrl(event.target.value)}
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Validating...' : 'Analyze Repository'}
          </button>
        </div>
      </form>

      {message && <p>{message}</p>}

      {repository && (
        <div>
          <p>Owner: {repository.owner}</p>
          <p>Repository: {repository.repo}</p>
          <p>URL: {repository.repositoryUrl}</p>
        </div>
      )}
    </div>
  )
}

export default RepositoryForm
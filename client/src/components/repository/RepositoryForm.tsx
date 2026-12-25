import { useState, type FormEvent } from 'react'
import { useAuth } from '../../context/AuthContext'
import { addRepository } from '../../services/repositoryApi'
import type { Repository } from '../../services/repositoryApi'
import './RepositoryForm.css'

interface RepositoryFormProps {
  onRepositoryAdded: (repository: Repository) => void
}

function RepositoryForm({
  onRepositoryAdded,
}: RepositoryFormProps) {
  const { token } = useAuth()

  const [repositoryUrl, setRepositoryUrl] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const [repository, setRepository] =
    useState<Repository | null>(null)

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    if (!token) {
      setMessage('Please log in again.')
      return
    }

    setLoading(true)
    setMessage('')
    setRepository(null)

    try {
      const result = await addRepository(repositoryUrl, token)

      setRepository(result)
      setMessage('Repository added successfully!')

      onRepositoryAdded(result)

      setRepositoryUrl('')
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Something went wrong',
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
            type="url"
            placeholder="https://github.com/username/repository"
            value={repositoryUrl}
            onChange={(event) =>
              setRepositoryUrl(event.target.value)
            }
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Adding...' : 'Analyze Repository'}
          </button>
        </div>
      </form>

      {message && <p>{message}</p>}

      {repository && (
        <div>
          <p>Owner: {repository.owner}</p>
          <p>Repository: {repository.name}</p>
          <p>URL: {repository.github_url}</p>
        </div>
      )}
    </div>
  )
}

export default RepositoryForm
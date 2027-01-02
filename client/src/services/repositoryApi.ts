const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/repositories`

export interface Repository {
  id: string
  user_id: string
  name: string
  owner: string
  github_url: string
  description: string | null
  default_branch: string
  visibility: string
  created_at: string
}

interface RepositoryResponse {
  status: string
  message: string
  data: Repository | Repository[]
}

const handleResponse = async (response: Response) => {
  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Something went wrong')
  }

  return result as RepositoryResponse
}

export const getRepositories = async (
  token: string,
): Promise<Repository[]> => {
  const response = await fetch(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const result = await handleResponse(response)

  return result.data as Repository[]
}

export const addRepository = async (
  repositoryUrl: string,
  token: string,
): Promise<Repository> => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ repositoryUrl }),
  })

  const result = await handleResponse(response)

  return result.data as Repository
}
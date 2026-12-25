export interface GitHubRepository {
  name: string
  full_name: string
  owner: {
    login: string
  }
  html_url: string
  description: string | null
  default_branch: string
  visibility: string
}

export const fetchGitHubRepository = async (
  owner: string,
  repo: string,
): Promise<GitHubRepository> => {
  const response = await fetch(
    `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
    {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'CommitIQ',
        'X-GitHub-Api-Version': '2022-11-28',
      },
    },
  )

  if (response.status === 404) {
    throw new Error('GitHub repository not found. Check the URL.')
  }

  if (response.status === 403 || response.status === 429) {
    throw new Error(
      'GitHub API rate limit reached. Please try again later.',
    )
  }

  if (!response.ok) {
    throw new Error('Unable to retrieve repository information from GitHub.')
  }

  return (await response.json()) as GitHubRepository
}
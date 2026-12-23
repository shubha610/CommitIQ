export const validateRepositoryUrl = (repositoryUrl: string) => {
  const parsedUrl = new URL(repositoryUrl)

  if (parsedUrl.hostname !== 'github.com') {
    throw new Error('Only GitHub repository URLs are allowed')
  }

  const pathParts = parsedUrl.pathname.split('/').filter(Boolean)

  if (pathParts.length !== 2) {
    throw new Error('Invalid GitHub repository URL')
  }

  const owner = pathParts[0]
  const repo = pathParts[1].replace(/\.git$/, '')

  return {
    owner,
    repo,
    repositoryUrl: `https://github.com/${owner}/${repo}`,
  }
}
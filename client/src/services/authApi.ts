const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth`

export interface User {
  id: string
  name: string
  email: string
}

interface AuthResponse {
  status: string
  message: string
  data: {
    user: User
    token: string
  }
}

interface RegisterResponse {
  status: string
  message: string
  data: User
}

export const loginUser = async (
  email: string,
  password: string,
): Promise<AuthResponse> => {
  const response = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Login failed')
  }

  return result
}

export const registerUser = async (
  name: string,
  email: string,
  password: string,
): Promise<RegisterResponse> => {
  const response = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, email, password }),
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Registration failed')
  }

  return result
}
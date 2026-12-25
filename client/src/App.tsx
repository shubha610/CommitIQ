import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'

import Sidebar from './components/layout/Sidebar'
import ProtectedRoute from './components/auth/ProtectedRoute'

import { AuthProvider, useAuth } from './context/AuthContext'

const DashboardLayout = () => {
  const { user, logout } = useAuth()

  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content">
        <header className="top-header">
          <div>
            <h1>Welcome, {user?.name}</h1>
            <p>Here's an overview of your repositories.</p>
          </div>

          <button onClick={logout}>
            Logout
          </button>
        </header>

        <Dashboard />
      </main>
    </div>
  )
}

const AppRoutes = () => {
  const { token, user } = useAuth()

  return (
    <Routes>
      <Route
        path="/login"
        element={
          token && user
            ? <Navigate to="/" replace />
            : <Login />
        }
      />

      <Route
        path="/register"
        element={
          token && user
            ? <Navigate to="/" replace />
            : <Register />
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<DashboardLayout />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
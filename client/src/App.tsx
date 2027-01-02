import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from 'react-router-dom'

import RepositoryDetails from './pages/RepositoryDetails'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import Repositories from './pages/Repositories'
import CodeAnalysis from './pages/CodeAnalysis'

import Sidebar from './components/layout/Sidebar'
import ProtectedRoute from './components/auth/ProtectedRoute'

import { AuthProvider, useAuth } from './context/AuthContext'

const DashboardLayout = () => {
  const { logout } = useAuth()

  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content">
        <header className="top-header">
          <div>
            <h1>COMMITIQ</h1>
            <p>Here's an overview of your repositories.</p>
          </div>

          <button className="logout-button" onClick={logout}>
            Logout
          </button>
        </header>

        <Outlet />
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
          token && user ? <Navigate to="/" replace /> : <Login />
        }
      />

      <Route
        path="/register"
        element={
          token && user ? <Navigate to="/" replace /> : <Register />
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Dashboard />} />

          <Route
            path="/repositories"
            element={<Repositories />}
          />

          <Route
            path="/repositories/:id"
            element={<RepositoryDetails />}
          />

          <Route
            path="/analysis"
            element={<CodeAnalysis />}
          />
        </Route>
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
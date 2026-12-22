
import Sidebar from './components/layout/Sidebar'
import Dashboard from './pages/Dashboard'
import './App.css'

function App() {
  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content">
        <header className="top-header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome to your code intelligence workspace.</p>
          </div>

          <div className="user-profile">
            <span>SP</span>
          </div>
        </header>

        <Dashboard />
      </main>
    </div>
  )
}

export default App
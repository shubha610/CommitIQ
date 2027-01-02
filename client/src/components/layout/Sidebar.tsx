import { NavLink } from 'react-router-dom'

import './Sidebar.css'

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>CommitIQ</h2>
        <span>CODE INTELLIGENCE</span>
      </div>

      <nav className="sidebar-nav">
        <p className="nav-heading">MENU</p>

        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `nav-item ${isActive ? 'active' : ''}`
          }
        >
          <span>◫</span>
          Dashboard
        </NavLink>

        <NavLink
          to="/repositories"
          end
          className={({ isActive }) =>
            `nav-item ${isActive ? 'active' : ''}`
          }
        >
          <span>◈</span>
          Repositories
        </NavLink>

        <NavLink
  to="/analysis"
          className={({ isActive }) =>
            `nav-item ${isActive ? 'active' : ''}`
          }
        >
          <span>⌁</span>
          Code Analysis
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <p>CommitIQ v1.0</p>
        <span>Built for better code.</span>
      </div>
    </aside>
  )
}

export default Sidebar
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

        <a href="#" className="nav-item active">
          <span>◫</span>
          Dashboard
        </a>

        <a href="#" className="nav-item">
          <span>◈</span>
          Repositories
        </a>

        <a href="#" className="nav-item">
          <span>⌁</span>
          Code Analysis
        </a>

        <p className="nav-heading settings-heading">PREFERENCES</p>

        <a href="#" className="nav-item">
          <span>⚙</span>
          Settings
        </a>
      </nav>

      <div className="sidebar-footer">
        <p>CommitIQ v1.0</p>
        <span>Built for better code.</span>
      </div>
    </aside>
  )
}

export default Sidebar
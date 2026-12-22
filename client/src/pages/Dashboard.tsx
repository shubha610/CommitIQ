import StatCard from '../components/common/StatCard'
import RepositoryForm from '../components/repository/RepositoryForm'
import { dashboardStats } from '../data/dashboardData'

function Dashboard() {
  return (
    <section className="dashboard-content">
      <div className="page-heading">
        <h2>Welcome to CommitIQ 👋</h2>
        <p>
          Your codebase intelligence and maintainability
          workspace starts here.
        </p>
      </div>

      <div className="stats-grid">
  {dashboardStats.map((stat) => (
    <StatCard
    key={stat.id}
      title={stat.title}
      value={stat.value}
      description={stat.description}
    />
  ))}
</div>
      
    <RepositoryForm />

    </section>
  )
}

export default Dashboard
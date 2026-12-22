import './RepositoryForm.css'

function RepositoryForm() {
  return (
    <div className="repository-form">
      <div>
        <h3>Analyze a Repository</h3>
        <p>Enter a GitHub repository URL to get started.</p>
      </div>

      <div className="repository-input-group">
        <input
          type="text"
          placeholder="https://github.com/username/repository"
        />

        <button>Analyze Repository</button>
      </div>
    </div>
  )
}

export default RepositoryForm
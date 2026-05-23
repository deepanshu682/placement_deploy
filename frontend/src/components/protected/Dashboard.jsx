import { useEffect, useState, useContext } from 'react'
import axiosInstance from '../../axiosInstance'
import { AuthContext } from '../../AuthProvider'
import { Link } from 'react-router-dom'

const Dashboard = () => {
  const { user } = useContext(AuthContext)
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState({ text: '', type: '' })
  
  // Filter state for recruiter view
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const fetchApplications = async () => {
    setLoading(true)
    try {
      const res = await axiosInstance.get('/applications/')
      const data = Array.isArray(res.data) ? res.data : (res.data.results || [])
      setApplications(data)
    } catch (err) {
      console.error('Error fetching applications:', err)
      setMessage({ text: 'Failed to retrieve dashboard details.', type: 'danger' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchApplications()
  }, [])

  const handleUpdateStatus = async (appId, newStatus) => {
    try {
      await axiosInstance.patch(`/applications/${appId}/status/`, { status: newStatus })
      
      // Update local state instantly
      setApplications(prev => 
        prev.map(app => app.id === appId ? { ...app, status: newStatus } : app)
      )
      
      setMessage({ text: `Application status updated to "${newStatus}"!`, type: 'success' })
      setTimeout(() => setMessage({ text: '', type: '' }), 3000)
    } catch (err) {
      console.error('Error updating status:', err)
      const errMsg = err.response?.data?.detail || 'Failed to update application status.'
      setMessage({ text: errMsg, type: 'danger' })
      setTimeout(() => setMessage({ text: '', type: '' }), 3000)
    }
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <div className="spinner-border text-info" role="status">
          <span className="visually-hidden">Loading Dashboard...</span>
        </div>
      </div>
    )
  }

  // --- Student Dashboard Calculation & View ---
  if (user?.role === 'student') {
    const totalApplied = applications.length
    const totalShortlisted = applications.filter(a => a.status === 'shortlisted').length
    const totalSelected = applications.filter(a => a.status === 'selected').length
    const totalRejected = applications.filter(a => a.status === 'rejected').length

    return (
      <div className="container animate-fade-in">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
          <div>
            <h1 className="text-light fw-bold">Student Dashboard</h1>
            <p className="text-secondary">Welcome back, {user.username}. Manage your placement applications below.</p>
          </div>
          <Link to="/jobs" className="btn btn-primary-gradient py-2 px-4">
            Browse New Jobs
          </Link>
        </div>

        {message.text && (
          <div className={`alert alert-${message.type} glass-panel border-0 text-light mb-4`} role="alert">
            {message.text}
          </div>
        )}

        {/* Stats Cards */}
        <div className="row g-4 mb-5">
          <div className="col-6 col-md-3">
            <div className="glass-card text-center py-4">
              <h2 className="text-light fw-bold">{totalApplied}</h2>
              <span className="text-muted small">Total Applied</span>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="glass-card text-center py-4" style={{ borderColor: 'rgba(245, 158, 11, 0.4)' }}>
              <h2 className="text-warning fw-bold">{totalShortlisted}</h2>
              <span className="text-muted small">Shortlisted</span>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="glass-card text-center py-4" style={{ borderColor: 'rgba(16, 185, 129, 0.4)' }}>
              <h2 className="text-success fw-bold">{totalSelected}</h2>
              <span className="text-muted small">Selected</span>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="glass-card text-center py-4" style={{ borderColor: 'rgba(239, 68, 68, 0.4)' }}>
              <h2 className="text-danger fw-bold">{totalRejected}</h2>
              <span className="text-muted small">Rejected</span>
            </div>
          </div>
        </div>

        {/* Applications List */}
        <h3 className="text-light mb-4">Your Application History</h3>
        {applications.length === 0 ? (
          <div className="glass-panel p-5 text-center my-4">
            <h4 className="text-secondary">You haven't applied for any jobs yet.</h4>
            <p className="text-muted">Start applying by browsing open opportunities.</p>
            <Link to="/jobs" className="btn btn-primary-gradient mt-3">Browse Jobs</Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="custom-table text-light">
              <thead>
                <tr>
                  <th>Job Designation</th>
                  <th>Company</th>
                  <th>Applied Date</th>
                  <th>Package</th>
                  <th className="text-end">Status</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.id}>
                    <td>
                      <strong className="text-light">{app.job_title}</strong>
                      <span className="d-block text-muted small">{app.job_details?.location}</span>
                    </td>
                    <td>{app.company_name}</td>
                    <td>{new Date(app.applied_date).toLocaleDateString()}</td>
                    <td>{app.job_details?.salary || 'N/A'}</td>
                    <td className="text-end">
                      <span className={`badge-status badge-${app.status}`}>
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )
  }

  // --- Company / Recruiter Dashboard Calculation & View ---
  if (user?.role === 'company') {
    const totalReceived = applications.length
    const totalShortlisted = applications.filter(a => a.status === 'shortlisted').length
    const totalSelected = applications.filter(a => a.status === 'selected').length
    const pendingReview = applications.filter(a => a.status === 'applied').length

    // Recruiter filters
    const filteredApps = applications.filter(app => {
      const matchesSearch = 
        app.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.job_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.student_skills?.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesStatus = statusFilter === '' || app.status === statusFilter

      return matchesSearch && matchesStatus
    })

    return (
      <div className="container animate-fade-in">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
          <div>
            <h1 className="text-light fw-bold">Company Dashboard</h1>
            <p className="text-secondary">Welcome, {user.username}. Review candidate resumes and select/shortlist candidates.</p>
          </div>
          <Link to="/jobs/post" className="btn btn-teal-gradient py-2 px-4">
            Post Another Job
          </Link>
        </div>

        {message.text && (
          <div className={`alert alert-${message.type} glass-panel border-0 text-light mb-4`} role="alert">
            {message.text}
          </div>
        )}

        {/* Stats Cards */}
        <div className="row g-4 mb-5">
          <div className="col-6 col-md-3">
            <div className="glass-card text-center py-4">
              <h2 className="text-light fw-bold">{totalReceived}</h2>
              <span className="text-muted small">Applications Received</span>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="glass-card text-center py-4" style={{ borderColor: 'rgba(99, 102, 241, 0.4)' }}>
              <h2 className="text-info fw-bold">{pendingReview}</h2>
              <span className="text-muted small">Pending Review</span>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="glass-card text-center py-4" style={{ borderColor: 'rgba(245, 158, 11, 0.4)' }}>
              <h2 className="text-warning fw-bold">{totalShortlisted}</h2>
              <span className="text-muted small">Shortlisted</span>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="glass-card text-center py-4" style={{ borderColor: 'rgba(16, 185, 129, 0.4)' }}>
              <h2 className="text-success fw-bold">{totalSelected}</h2>
              <span className="text-muted small">Selected</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="glass-panel p-4 mb-4">
          <div className="row g-3">
            <div className="col-md-8">
              <input 
                type="text" 
                className="form-control" 
                placeholder="Search candidates by name, job title, or key skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <select 
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="applied">Applied (Pending)</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="selected">Selected</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        {/* Applications received table */}
        <h3 className="text-light mb-4">Applications and Candidate screening</h3>
        {filteredApps.length === 0 ? (
          <div className="glass-panel p-5 text-center my-4">
            <h4 className="text-secondary">No applications found.</h4>
            <p className="text-muted">Once students apply to your jobs, they will appear here.</p>
          </div>
        ) : (
          <div className="table-responsive animate-fade-in">
            <table className="custom-table text-light">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Designation</th>
                  <th>Skills</th>
                  <th>Resume</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApps.map((app) => (
                  <tr key={app.id}>
                    <td>
                      <strong className="text-light">{app.student_name}</strong>
                      <span className="d-block text-muted small">{app.student_college} • {app.student_branch}</span>
                      <span className="d-block text-secondary small">Graduation: {app.student_graduation_year || 'N/A'}</span>
                    </td>
                    <td>{app.job_title}</td>
                    <td>
                      <div className="d-flex flex-wrap gap-1" style={{ maxWidth: '250px' }}>
                        {app.student_skills?.split(',').map((skill, index) => (
                          <span key={index} className="badge bg-secondary bg-opacity-20 text-info font-weight-normal py-1 px-2 rounded-pill small" style={{ fontSize: '10px' }}>
                            {skill.trim()}
                          </span>
                        )) || <span className="text-muted small">No skills added</span>}
                      </div>
                    </td>
                    <td>
                      {app.student_resume ? (
                        <a 
                          href={app.student_resume} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="btn btn-secondary-glass btn-sm"
                        >
                          <i className="bi bi-file-earmark-pdf"></i> Resume
                        </a>
                      ) : (
                        <span className="text-muted small">No Resume</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge-status badge-${app.status}`}>
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="btn-group gap-1">
                        {app.status === 'applied' && (
                          <>
                            <button 
                              className="btn btn-warning btn-sm"
                              onClick={() => handleUpdateStatus(app.id, 'shortlisted')}
                            >
                              Shortlist
                            </button>
                            <button 
                              className="btn btn-danger btn-sm"
                              onClick={() => handleUpdateStatus(app.id, 'rejected')}
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {app.status === 'shortlisted' && (
                          <>
                            <button 
                              className="btn btn-success btn-sm"
                              onClick={() => handleUpdateStatus(app.id, 'selected')}
                            >
                              Select
                            </button>
                            <button 
                              className="btn btn-danger btn-sm"
                              onClick={() => handleUpdateStatus(app.id, 'rejected')}
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {app.status !== 'applied' && app.status !== 'shortlisted' && (
                          <select 
                            className="form-select form-select-sm bg-dark border-secondary border-opacity-25"
                            value={app.status}
                            onChange={(e) => handleUpdateStatus(app.id, e.target.value)}
                            style={{ width: '120px' }}
                          >
                            <option value="applied">Applied</option>
                            <option value="shortlisted">Shortlisted</option>
                            <option value="selected">Selected</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )
  }

  // Fallback for roles that aren't defined
  return (
    <div className="container py-5 text-center">
      <h2 className="text-danger">Invalid User Role</h2>
      <p className="text-secondary">Please contact the admin.</p>
    </div>
  )
}

export default Dashboard
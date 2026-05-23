import { useState, useContext, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axiosInstance from '../../axiosInstance'
import { AuthContext } from '../../AuthProvider'

const PostJob = () => {
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()
  
  console.log("PostJob rendered, user context is:", user)

  // Form fields state
  const [formData, setFormData] = useState({
    title: '',
    job_type: 'fulltime',
    location: '',
    salary: '',
    deadline: '',
    description: ''
  })
  
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ text: '', type: '' })

  // Security guard: Ensure only companies can access this page
  useEffect(() => {
    if (user && user.role !== 'company') {
      console.log("PostJob security check: user is not a company, redirecting to dashboard. User role:", user.role)
      setMessage({ text: 'Access denied. Only companies can post jobs.', type: 'danger' })
      setTimeout(() => navigate('/dashboard'), 3000)
    }
  }, [user, navigate])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage({ text: '', type: '' })

    try {
      await axiosInstance.post('/jobs/', formData)
      setMessage({ text: 'Job posted successfully! Redirecting...', type: 'success' })
      setFormData({
        title: '',
        job_type: 'fulltime',
        location: '',
        salary: '',
        deadline: '',
        description: ''
      })
      setTimeout(() => {
        navigate('/dashboard')
      }, 2000)
    } catch (err) {
      console.error('Error posting job:', err)
      const errorMsg = err.response?.data 
        ? Object.entries(err.response.data).map(([key, val]) => `${key}: ${val}`).join(', ')
        : 'Failed to post job. Please check the inputs.'
      setMessage({ text: errorMsg, type: 'danger' })
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="container py-5 text-center text-light">
        <div className="spinner-border text-info mb-3" role="status"></div>
        <p>Loading user profile...</p>
      </div>
    )
  }

  if (user.role !== 'company') {
    return (
      <div className="container py-5 animate-fade-in">
        <div className="alert alert-danger glass-panel border-0 text-light py-4 text-center">
          <h4>Access Denied</h4>
          <p>Redirecting to dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container py-4 animate-fade-in" style={{ maxWidth: '750px' }}>
      <div className="glass-panel p-5">
        <div className="text-center mb-4">
          <h2 className="gradient-text fw-bold">Post a New Job Opportunity</h2>
          <p className="text-secondary">Provide details below to publish a job or internship for students</p>
        </div>

        {message.text && (
          <div className={`alert alert-${message.type} glass-panel text-light border-0 mb-4`} role="alert">
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row g-3 mb-4">
            <div className="col-md-8">
              <label htmlFor="title" className="form-label text-secondary small fw-bold">Job Title</label>
              <input
                type="text"
                id="title"
                name="title"
                required
                className="form-control"
                placeholder="e.g. Associate Backend Developer"
                value={formData.title}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-4">
              <label htmlFor="job_type" className="form-label text-secondary small fw-bold">Job Type</label>
              <select
                id="job_type"
                name="job_type"
                className="form-select"
                value={formData.job_type}
                onChange={handleChange}
              >
                <option value="fulltime">Full Time</option>
                <option value="internship">Internship</option>
              </select>
            </div>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <label htmlFor="location" className="form-label text-secondary small fw-bold">Location</label>
              <input
                type="text"
                id="location"
                name="location"
                required
                className="form-control"
                placeholder="e.g. Bangalore, India (Hybrid)"
                value={formData.location}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-6">
              <label htmlFor="salary" className="form-label text-secondary small fw-bold">Salary / Package</label>
              <input
                type="text"
                id="salary"
                name="salary"
                required
                className="form-control"
                placeholder="e.g. $80,000/yr or 12 LPA"
                value={formData.salary}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="deadline" className="form-label text-secondary small fw-bold">Application Deadline</label>
            <input
              type="date"
              id="deadline"
              name="deadline"
              required
              className="form-control"
              value={formData.deadline}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]} // prevent past dates
            />
          </div>

          <div className="mb-4">
            <label htmlFor="description" className="form-label text-secondary small fw-bold">Job Description</label>
            <textarea
              id="description"
              name="description"
              required
              rows="6"
              className="form-control"
              placeholder="Describe roles, responsibilities, required skills, and qualification criteria..."
              value={formData.description}
              onChange={handleChange}
            ></textarea>
          </div>

          <div className="d-grid gap-2">
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary-gradient py-3"
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Posting Job...
                </>
              ) : 'Publish Job Posting'}
            </button>
            <button
              type="button"
              className="btn btn-secondary-glass py-3 mt-2"
              onClick={() => navigate('/dashboard')}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PostJob

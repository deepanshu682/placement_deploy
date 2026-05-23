import { useState, useEffect } from 'react'
import axiosInstance from '../../axiosInstance'

const BrowseJobs = () => {
  const [jobs, setJobs] = useState([])
  const [appliedJobIds, setAppliedJobIds] = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [selectedJob, setSelectedJob] = useState(null)
  
  // Search & Filter state
  const [search, setSearch] = useState('')
  const [jobType, setJobType] = useState('')
  const [location, setLocation] = useState('')

  const [message, setMessage] = useState({ text: '', type: '' })

  const fetchJobs = async () => {
    setLoading(true)
    try {
      // Build query string
      let query = '?'
      if (search) query += `search=${encodeURIComponent(search)}&`
      if (jobType) query += `job_type=${encodeURIComponent(jobType)}&`
      if (location) query += `location=${encodeURIComponent(location)}&`

      const res = await axiosInstance.get(`/jobs/${query}`)
      // DRF might return paginated results: check if res.data is array or has a results key
      const jobList = Array.isArray(res.data) ? res.data : (res.data.results || [])
      setJobs(jobList)
    } catch (err) {
      console.error('Error fetching jobs:', err)
      setMessage({ text: 'Failed to load jobs.', type: 'danger' })
    } finally {
      setLoading(false)
    }
  }

  const fetchApplications = async () => {
    try {
      const res = await axiosInstance.get('/applications/')
      const appList = Array.isArray(res.data) ? res.data : (res.data.results || [])
      const ids = new Set(appList.map(app => app.job))
      setAppliedJobIds(ids)
    } catch (err) {
      console.error('Error fetching student applications:', err)
    }
  }

  useEffect(() => {
    fetchApplications()
  }, [])

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchJobs()
    }, 300) // Debounce API calls for text input
    return () => clearTimeout(delayDebounce)
  }, [search, jobType, location])

  const handleApply = async (jobId) => {
    try {
      await axiosInstance.post(`/jobs/${jobId}/apply/`)
      setAppliedJobIds(prev => new Set([...prev, jobId]))
      setMessage({ text: 'Application submitted successfully!', type: 'success' })
      setTimeout(() => setMessage({ text: '', type: '' }), 4000)
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to submit application.'
      setMessage({ text: errMsg, type: 'danger' })
      setTimeout(() => setMessage({ text: '', type: '' }), 4000)
    }
  }

  return (
    <div className="container animate-fade-in">
      <div className="text-center py-4">
        <h1 className="display-5 text-light fw-bold">Explore Opportunities</h1>
        <p className="text-secondary">Search and apply for placement jobs and internships</p>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type} alert-dismissible fade show glass-panel text-light border-0 shadow-lg mb-4`} role="alert">
          {message.text}
          <button type="button" className="btn-close btn-close-white" onClick={() => setMessage({ text: '', type: '' })}></button>
        </div>
      )}

      {/* Filter panel */}
      <div className="glass-panel p-4 mb-4">
        <div className="row g-3">
          <div className="col-md-5">
            <label className="form-label text-secondary fs-6">Search jobs, keywords, or company</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. Software Engineer, Google..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label text-secondary fs-6">Job Type</label>
            <select 
              className="form-select"
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
            >
              <option value="">All Types</option>
              <option value="fulltime">Full Time</option>
              <option value="internship">Internship</option>
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label text-secondary fs-6">Location</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. Bangalore, Remote..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Job listings */}
      {loading ? (
        <div className="d-flex justify-content-center align-items-center py-5">
          <div className="spinner-border text-info" role="status">
            <span className="visually-hidden">Loading opportunities...</span>
          </div>
        </div>
      ) : jobs.length === 0 ? (
        <div className="glass-panel p-5 text-center my-4">
          <h4 className="text-secondary">No openings found matching your criteria.</h4>
          <p className="text-muted">Try clearing filters or search terms.</p>
        </div>
      ) : (
        <div className="row g-4">
          {jobs.map((job) => {
            const hasApplied = appliedJobIds.has(job.id)
            const isDeadlinePassed = new Date(job.deadline) < new Date().setHours(0,0,0,0)

            return (
              <div className="col-md-6 col-lg-4" key={job.id}>
                <div className="glass-card h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex align-items-center mb-3">
                      {job.company_logo ? (
                        <img 
                          src={job.company_logo} 
                          alt={job.company_name} 
                          className="rounded-circle me-3" 
                          style={{ width: '48px', height: '48px', objectFit: 'cover', border: '1px solid rgba(255,255,255,0.1)' }}
                        />
                      ) : (
                        <div className="rounded-circle bg-secondary d-flex align-items-center justify-content-center text-light me-3" style={{ width: '48px', height: '48px', fontSize: '18px', fontWeight: 'bold' }}>
                          {job.company_name?.charAt(0).toUpperCase() || 'C'}
                        </div>
                      )}
                      <div>
                        <h5 className="mb-0 text-light">{job.title}</h5>
                        <p className="text-secondary small mb-0">{job.company_name}</p>
                      </div>
                    </div>

                    <div className="mb-3">
                      <span className={`badge-status me-2 ${job.job_type === 'internship' ? 'badge-applied' : 'badge-selected'}`}>
                        {job.job_type === 'internship' ? 'Internship' : 'Full Time'}
                      </span>
                      <span className="text-secondary small me-3"><i className="bi bi-geo-alt"></i> {job.location}</span>
                    </div>

                    <p className="text-muted small mb-4" style={{ display: '-webkit-box', WebkitLineClamp: '3', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {job.description}
                    </p>
                  </div>

                  <div>
                    <hr className="border-secondary opacity-25 my-3" />
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <span className="text-muted d-block small">Salary</span>
                        <span className="text-info fw-bold">{job.salary}</span>
                      </div>
                      <div className="text-end">
                        <span className="text-muted d-block small">Deadline</span>
                        <span className="text-danger small">{job.deadline}</span>
                      </div>
                    </div>

                    <div className="d-grid gap-2 d-md-flex justify-content-md-between">
                      <button 
                        className="btn btn-secondary-glass btn-sm flex-grow-1"
                        onClick={() => setSelectedJob(job)}
                        data-bs-toggle="modal" 
                        data-bs-target="#jobDetailsModal"
                      >
                        Details
                      </button>

                      {hasApplied ? (
                        <button className="btn btn-secondary-glass btn-sm flex-grow-1" disabled>
                          Applied ✓
                        </button>
                      ) : isDeadlinePassed ? (
                        <button className="btn btn-danger btn-sm flex-grow-1" disabled>
                          Closed
                        </button>
                      ) : (
                        <button 
                          className="btn btn-primary-gradient btn-sm flex-grow-1"
                          onClick={() => handleApply(job.id)}
                        >
                          Apply Now
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Bootstrap Modal for Job Details */}
      {selectedJob && (
        <div className="modal fade" id="jobDetailsModal" tabIndex="-1" aria-labelledby="jobDetailsModalLabel" aria-hidden="true">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content glass-panel text-light border-0 shadow-2xl">
              <div className="modal-header border-bottom border-secondary border-opacity-25 py-3">
                <h5 className="modal-title fw-bold" id="jobDetailsModalLabel">{selectedJob.title}</h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div className="modal-body p-4">
                <div className="d-flex align-items-center mb-4">
                  {selectedJob.company_logo ? (
                    <img 
                      src={selectedJob.company_logo} 
                      alt={selectedJob.company_name} 
                      className="rounded-circle me-3" 
                      style={{ width: '64px', height: '64px', objectFit: 'cover' }}
                    />
                  ) : (
                    <div className="rounded-circle bg-secondary d-flex align-items-center justify-content-center text-light me-3" style={{ width: '64px', height: '64px', fontSize: '24px', fontWeight: 'bold' }}>
                      {selectedJob.company_name?.charAt(0).toUpperCase() || 'C'}
                    </div>
                  )}
                  <div>
                    <h4 className="mb-0 text-light">{selectedJob.company_name}</h4>
                    <p className="text-secondary mb-0">
                      {selectedJob.company_details?.website && (
                        <a href={selectedJob.company_details.website} target="_blank" rel="noreferrer" className="me-3 small">
                          Visit Website <i className="bi bi-box-arrow-up-right"></i>
                        </a>
                      )}
                      <span className="small text-muted">{selectedJob.location}</span>
                    </p>
                  </div>
                </div>

                <div className="row g-3 mb-4">
                  <div className="col-sm-4">
                    <div className="p-3 bg-secondary bg-opacity-10 rounded border border-secondary border-opacity-10">
                      <span className="text-muted d-block small">Salary Offer</span>
                      <strong className="text-info fs-5">{selectedJob.salary}</strong>
                    </div>
                  </div>
                  <div className="col-sm-4">
                    <div className="p-3 bg-secondary bg-opacity-10 rounded border border-secondary border-opacity-10">
                      <span className="text-muted d-block small">Job Type</span>
                      <strong className="text-light fs-5 capitalize">{selectedJob.job_type === 'fulltime' ? 'Full Time' : 'Internship'}</strong>
                    </div>
                  </div>
                  <div className="col-sm-4">
                    <div className="p-3 bg-secondary bg-opacity-10 rounded border border-secondary border-opacity-10">
                      <span className="text-muted d-block small">Apply Before</span>
                      <strong className="text-danger fs-5">{selectedJob.deadline}</strong>
                    </div>
                  </div>
                </div>

                <h5 className="text-light mb-3 fw-bold">Job Description</h5>
                <div className="text-secondary fs-6 lh-lg" style={{ whiteSpace: 'pre-wrap' }}>
                  {selectedJob.description}
                </div>
              </div>
              <div className="modal-footer border-top border-secondary border-opacity-25">
                <button type="button" className="btn btn-secondary-glass" data-bs-dismiss="modal">Close</button>
                {appliedJobIds.has(selectedJob.id) ? (
                  <button className="btn btn-secondary-glass" disabled>
                    Applied ✓
                  </button>
                ) : new Date(selectedJob.deadline) < new Date().setHours(0,0,0,0) ? (
                  <button className="btn btn-danger" disabled>
                    Application Closed
                  </button>
                ) : (
                  <button 
                    type="button" 
                    className="btn btn-primary-gradient" 
                    onClick={() => {
                      handleApply(selectedJob.id)
                    }}
                    data-bs-dismiss="modal"
                  >
                    Apply Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default BrowseJobs

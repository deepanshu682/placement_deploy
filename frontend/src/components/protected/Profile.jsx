import { useState, useEffect, useContext } from 'react'
import axiosInstance from '../../axiosInstance'
import { AuthContext } from '../../AuthProvider'

const Profile = () => {
  const { user } = useContext(AuthContext)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ text: '', type: '' })

  // Student specific state
  const [studentData, setStudentData] = useState({
    email: '',
    phone: '',
    college: '',
    branch: '',
    graduation_year: '',
    skills: '',
    profile_image_url: '',
    resume_url: ''
  })
  const [resumeFile, setResumeFile] = useState(null)
  const [profileImageFile, setProfileImageFile] = useState(null)

  // Company specific state
  const [companyData, setCompanyData] = useState({
    email: '',
    phone: '',
    company_name: '',
    website: '',
    location: '',
    description: '',
    logo_url: ''
  })
  const [logoFile, setLogoFile] = useState(null)

  useEffect(() => {
    const fetchProfileData = async () => {
      setLoading(true)
      try {
        if (user?.role === 'student') {
          const res = await axiosInstance.get('/profile/student/')
          setStudentData({
            email: res.data.email || '',
            phone: res.data.phone || '',
            college: res.data.college || '',
            branch: res.data.branch || '',
            graduation_year: res.data.graduation_year || '',
            skills: res.data.skills || '',
            profile_image_url: res.data.profile_image || '',
            resume_url: res.data.resume || ''
          })
        } else if (user?.role === 'company') {
          const res = await axiosInstance.get('/profile/company/')
          setCompanyData({
            email: res.data.email || '',
            phone: res.data.phone || '',
            company_name: res.data.company_name || '',
            website: res.data.website || '',
            location: res.data.location || '',
            description: res.data.description || '',
            logo_url: res.data.logo || ''
          })
        }
      } catch (err) {
        console.error('Error fetching profile:', err)
        setMessage({ text: 'Failed to load profile details.', type: 'danger' })
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      fetchProfileData()
    }
  }, [user])

  const handleStudentChange = (e) => {
    const { name, value } = e.target
    setStudentData(prev => ({ ...prev, [name]: value }))
  }

  const handleCompanyChange = (e) => {
    const { name, value } = e.target
    setCompanyData(prev => ({ ...prev, [name]: value }))
  }

  const handleStudentSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage({ text: '', type: '' })

    try {
      const data = new FormData()
      data.append('email', studentData.email)
      data.append('phone', studentData.phone)
      data.append('college', studentData.college)
      data.append('branch', studentData.branch)
      if (studentData.graduation_year) {
        data.append('graduation_year', studentData.graduation_year)
      }
      data.append('skills', studentData.skills)

      if (profileImageFile) {
        data.append('profile_image', profileImageFile)
      }
      if (resumeFile) {
        data.append('resume', resumeFile)
      }

      const res = await axiosInstance.put('/profile/student/', data, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      // Update state with new file URLs if any
      setStudentData(prev => ({
        ...prev,
        profile_image_url: res.data.profile_image || prev.profile_image_url,
        resume_url: res.data.resume || prev.resume_url
      }))
      
      setMessage({ text: 'Student profile updated successfully!', type: 'success' })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      console.error('Error saving student profile:', err)
      const errorMsg = err.response?.data?.detail || 'Failed to update profile.'
      setMessage({ text: errorMsg, type: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  const handleCompanySubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage({ text: '', type: '' })

    try {
      const data = new FormData()
      data.append('email', companyData.email)
      data.append('phone', companyData.phone)
      data.append('company_name', companyData.company_name)
      data.append('website', companyData.website)
      data.append('location', companyData.location)
      data.append('description', companyData.description)

      if (logoFile) {
        data.append('logo', logoFile)
      }

      const res = await axiosInstance.put('/profile/company/', data, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      setCompanyData(prev => ({
        ...prev,
        logo_url: res.data.logo || prev.logo_url
      }))

      setMessage({ text: 'Company profile updated successfully!', type: 'success' })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      console.error('Error saving company profile:', err)
      const errorMsg = err.response?.data?.detail || 'Failed to update profile.'
      setMessage({ text: errorMsg, type: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <div className="spinner-border text-info" role="status">
          <span className="visually-hidden">Loading profile...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="container py-4 animate-fade-in" style={{ maxWidth: '800px' }}>
      <div className="glass-panel p-5">
        <div className="text-center mb-5">
          <h2 className="gradient-text fw-bold">Manage Account Profile</h2>
          <p className="text-secondary">Keep your details up-to-date to improve placement processes</p>
        </div>

        {message.text && (
          <div className={`alert alert-${message.type} glass-panel text-light border-0 mb-4`} role="alert">
            {message.text}
          </div>
        )}

        {user?.role === 'student' ? (
          /* Student Form */
          <form onSubmit={handleStudentSubmit}>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label text-secondary small fw-bold">Full Name (Username)</label>
                <input type="text" className="form-control" value={user.username} disabled />
              </div>
              <div className="col-md-6">
                <label className="form-label text-secondary small fw-bold">Email Address</label>
                <input
                  type="email"
                  name="email"
                  required
                  className="form-control"
                  value={studentData.email}
                  onChange={handleStudentChange}
                />
              </div>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label text-secondary small fw-bold">Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  className="form-control"
                  placeholder="e.g. +91 9999999999"
                  value={studentData.phone}
                  onChange={handleStudentChange}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label text-secondary small fw-bold">College / University</label>
                <input
                  type="text"
                  name="college"
                  required
                  className="form-control"
                  placeholder="e.g. University School of Engineering"
                  value={studentData.college}
                  onChange={handleStudentChange}
                />
              </div>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-md-8">
                <label className="form-label text-secondary small fw-bold">Branch / Specialization</label>
                <input
                  type="text"
                  name="branch"
                  required
                  className="form-control"
                  placeholder="e.g. Computer Science and Engineering"
                  value={studentData.branch}
                  onChange={handleStudentChange}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label text-secondary small fw-bold">Graduation Year</label>
                <input
                  type="number"
                  name="graduation_year"
                  required
                  className="form-control"
                  placeholder="e.g. 2026"
                  value={studentData.graduation_year}
                  onChange={handleStudentChange}
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label text-secondary small fw-bold">Skills (Comma separated)</label>
              <input
                type="text"
                name="skills"
                required
                className="form-control"
                placeholder="e.g. React, Python, Django, SQL, Git"
                value={studentData.skills}
                onChange={handleStudentChange}
              />
            </div>

            <div className="row g-3 mb-5">
              <div className="col-md-6">
                <label className="form-label text-secondary small fw-bold">Profile Image</label>
                {studentData.profile_image_url && (
                  <div className="mb-2">
                    <img 
                      src={studentData.profile_image_url} 
                      alt="Profile" 
                      className="rounded" 
                      style={{ width: '80px', height: '80px', objectFit: 'cover', border: '1px solid var(--glass-border)' }} 
                    />
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="form-control"
                  onChange={(e) => setProfileImageFile(e.target.files[0])}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label text-secondary small fw-bold">Resume (PDF format)</label>
                {studentData.resume_url && (
                  <div className="mb-2">
                    <a 
                      href={studentData.resume_url} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="btn btn-secondary-glass btn-sm"
                    >
                      <i className="bi bi-file-earmark-pdf"></i> View Saved Resume
                    </a>
                  </div>
                )}
                <input
                  type="file"
                  accept=".pdf"
                  className="form-control"
                  onChange={(e) => setResumeFile(e.target.files[0])}
                />
              </div>
            </div>

            <div className="d-grid">
              <button type="submit" disabled={saving} className="btn btn-primary-gradient py-3">
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Saving Profile...
                  </>
                ) : 'Save Profile Details'}
              </button>
            </div>
          </form>
        ) : (
          /* Company Form */
          <form onSubmit={handleCompanySubmit}>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label text-secondary small fw-bold">Company Name</label>
                <input
                  type="text"
                  name="company_name"
                  required
                  className="form-control"
                  placeholder="e.g. Google India"
                  value={companyData.company_name}
                  onChange={handleCompanyChange}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label text-secondary small fw-bold">Official Email</label>
                <input
                  type="email"
                  name="email"
                  required
                  className="form-control"
                  value={companyData.email}
                  onChange={handleCompanyChange}
                />
              </div>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label text-secondary small fw-bold">Contact Phone</label>
                <input
                  type="text"
                  name="phone"
                  className="form-control"
                  placeholder="e.g. +91 8888888888"
                  value={companyData.phone}
                  onChange={handleCompanyChange}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label text-secondary small fw-bold">Corporate Website (URL)</label>
                <input
                  type="url"
                  name="website"
                  className="form-control"
                  placeholder="e.g. https://google.com"
                  value={companyData.website}
                  onChange={handleCompanyChange}
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label text-secondary small fw-bold">Location (HQ / Branch)</label>
              <input
                type="text"
                name="location"
                required
                className="form-control"
                placeholder="e.g. Bangalore, Karnataka"
                value={companyData.location}
                onChange={handleCompanyChange}
              />
            </div>

            <div className="mb-4">
              <label className="form-label text-secondary small fw-bold">Company Description</label>
              <textarea
                name="description"
                required
                rows="5"
                className="form-control"
                placeholder="Write a brief overview about the company's background, work culture, and focus..."
                value={companyData.description}
                onChange={handleCompanyChange}
              ></textarea>
            </div>

            <div className="mb-5">
              <label className="form-label text-secondary small fw-bold">Company Logo</label>
              {companyData.logo_url && (
                <div className="mb-2">
                  <img 
                    src={companyData.logo_url} 
                    alt="Company Logo" 
                    className="rounded" 
                    style={{ width: '80px', height: '80px', objectFit: 'cover', border: '1px solid var(--glass-border)' }} 
                  />
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                className="form-control"
                onChange={(e) => setLogoFile(e.target.files[0])}
              />
            </div>

            <div className="d-grid">
              <button type="submit" disabled={saving} className="btn btn-teal-gradient py-3">
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Saving Profile...
                  </>
                ) : 'Save Company Details'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default Profile

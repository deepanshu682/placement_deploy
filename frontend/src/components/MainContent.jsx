import { Link } from "react-router-dom"
import { useContext } from "react"
import { AuthContext } from "../AuthProvider"

const MainContent = () => {
  const { isLoggedIn, user } = useContext(AuthContext)

  return (
    <div className="container py-5">
      {/* Hero Section */}
      <div className="text-center py-5 animate-fade-in">
        <h1 className="display-4 fw-extrabold mb-3">
          Land Your Dream Job with <br />
          <span className="gradient-text">PlacementPortal</span>
        </h1>
        <p className="lead text-secondary mx-auto mb-5" style={{ maxWidth: "700px" }}>
          Discover internships and full-time opportunities with top companies, or post job openings to recruit elite student talent. The complete bridge between college and career.
        </p>

        <div className="d-flex justify-content-center gap-3 flex-wrap">
          {isLoggedIn ? (
            <Link to="/dashboard">
              <button className="btn btn-primary-gradient px-5 py-3">Go to Dashboard</button>
            </Link>
          ) : (
            <>
              <Link to="/register">
                <button className="btn btn-primary-gradient px-5 py-3">Get Started</button>
              </Link>
              <Link to="/login">
                <button className="btn btn-secondary-glass px-5 py-3">Sign In</button>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Features Grid */}
      <div className="row g-4 mt-5 pt-5 animate-fade-in delay-1">
        <div className="col-md-4">
          <div className="glass-card text-center h-100 p-4">
            <div className="d-inline-flex p-3 rounded-circle mb-4" style={{ background: "rgba(99, 102, 241, 0.1)", color: "var(--accent-primary)" }}>
              <svg width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
              </svg>
            </div>
            <h3 className="h4 mb-3 text-light">Diverse Job Board</h3>
            <p className="text-secondary mb-0">
              Browse countless Internship and Full-Time job listings with search, filter, and one-click application capabilities.
            </p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="glass-card text-center h-100 p-4">
            <div className="d-inline-flex p-3 rounded-circle mb-4" style={{ background: "rgba(20, 184, 166, 0.1)", color: "var(--accent-secondary)" }}>
              <svg width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
            </div>
            <h3 className="h4 mb-3 text-light">Resume Management</h3>
            <p className="text-secondary mb-0">
              Build your customized profile, outline your branch, college, graduation year, skills list, and upload resumes.
            </p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="glass-card text-center h-100 p-4">
            <div className="d-inline-flex p-3 rounded-circle mb-4" style={{ background: "rgba(168, 85, 247, 0.1)", color: "#a855f7" }}>
              <svg width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
              </svg>
            </div>
            <h3 className="h4 mb-3 text-light">Real-Time Tracking</h3>
            <p className="text-secondary mb-0">
              Recruiters can review applications and instantly update application status from Applied to Shortlisted, Selected, or Rejected.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MainContent
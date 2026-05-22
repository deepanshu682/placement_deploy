import React from 'react'

const Footer = () => {
  return (
    <footer className="footer py-5 mt-auto" style={{ borderTop: "1px solid var(--glass-border)", background: "rgba(10, 11, 16, 0.5)" }}>
      <div className="container">
        <div className="row justify-content-between align-items-center">
          <div className="col-md-6 text-center text-md-start mb-3 mb-md-0">
            <span className="gradient-text fw-bold fs-5">PlacementPortal</span>
            <p className="text-secondary mt-2 mb-0" style={{ fontSize: "14px" }}>
              Bridging the gap between talented students and leading global companies.
            </p>
          </div>
          <div className="col-md-6 text-center text-md-end">
            <p className="text-secondary mb-0" style={{ fontSize: "14px" }}>
              &copy; {new Date().getFullYear()} PlacementPortal. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
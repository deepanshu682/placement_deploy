import { Link, useNavigate } from "react-router-dom"
import { AuthContext } from "../AuthProvider"
import { useContext } from "react"
import axiosInstance from "../axiosInstance"

const Header = () => {
  const { isLoggedIn, setIsLoggedIn, user, setUser } = useContext(AuthContext)
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await axiosInstance.post("logout/")
    } catch (err) {
      console.error("Logout request failed:", err)
    } finally {
      setIsLoggedIn(false)
      setUser(null)
      console.log("Logged Out!")
      navigate('/login')
    }
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-custom py-3 mb-4">
      <div className="container">
        <Link className="navbar-brand font-weight-bold d-flex align-items-center" to="/">
          <span className="gradient-text fs-4 fw-bold">PlacementPortal</span>
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-lg-center">
            {isLoggedIn ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link text-light px-3" to="/dashboard">Dashboard</Link>
                </li>
                {user?.role === 'student' && (
                  <li className="nav-item">
                    <Link className="nav-link text-light px-3" to="/jobs">Browse Jobs</Link>
                  </li>
                )}
                {user?.role === 'company' && (
                  <li className="nav-item">
                    <Link className="nav-link text-light px-3" to="/jobs/post">Post a Job</Link>
                  </li>
                )}
                <li className="nav-item">
                  <Link className="nav-link text-light px-3 me-3" to="/profile">Profile</Link>
                </li>
                <li className="nav-item mt-2 mt-lg-0">
                  <button className="btn btn-secondary-glass py-2 px-4" onClick={handleLogout}>Logout</button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item mt-2 mt-lg-0">
                  <Link to="/login">
                    <button className="btn btn-secondary-glass py-2 px-4 me-3 w-100">Login</button>
                  </Link>
                </li>
                <li className="nav-item mt-2 mt-lg-0">
                  <Link to="/register">
                    <button className="btn btn-primary-gradient py-2 px-4 w-100">Register</button>
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  )
}

export default Header

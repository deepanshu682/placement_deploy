import { createContext, useState, useEffect } from "react"
import axiosInstance from "./axiosInstance"

const AuthContext = createContext()

const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const checkAuth = async () => {
    try {
      // Fetch authenticated user details
      const response = await axiosInstance.get("/user/")
      setUser(response.data)
      setIsLoggedIn(true)
    } catch (error) {
      setUser(null)
      setIsLoggedIn(false)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkAuth()
  }, [])

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "100vh", background: "var(--dark-gradient)" }}>
        <div className="spinner-border text-info" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{ isLoggedIn, setIsLoggedIn, user, setUser, checkAuth }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider
export { AuthContext }
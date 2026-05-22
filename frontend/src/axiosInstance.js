import axios from 'axios'
import API_BASE_URL from './api/config'

const baseURL = `${API_BASE_URL}/api/v1`

const axiosInstance = axios.create({
    baseURL: baseURL,
    headers: {'Content-Type': 'application/json'},
    withCredentials: true
})

// Request Interceptor
axiosInstance.interceptors.request.use(
    function(config) {
        // Modify the request here
        console.log("Config ->", config) // config is the request
        return config
    },
    function (error) { // This function recieves an error object
        return Promise.reject(error)
    }
)

// Response Interceptor
axiosInstance.interceptors.response.use(
    function(response) {        
        return response
    },
    async function(error) {
        const originalRequest = error.config // Stores the original request using the config
        
        // Check if the request is unauthorized and has not been retried yet
        // Exclude auth endpoints (login, register, logout, refresh) from automatic retry to prevent loops
        if (error.response && error.response.status === 401 && !originalRequest._retry) {
            const url = originalRequest.url || ''
            if (!url.includes("refresh/") && !url.includes("login/") && !url.includes("register/") && !url.includes("logout/")) {
                originalRequest._retry = true
                try {
                    await axiosInstance.post('refresh/')
                    return axiosInstance(originalRequest) // resend original request
                } catch(refreshError) {
                    console.log("Token refresh failed, user session expired.")
                    return Promise.reject(error)
                }
            }
        }
        return Promise.reject(error)
    }
)

export default axiosInstance
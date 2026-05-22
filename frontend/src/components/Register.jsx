import React, {useState} from 'react'
import axios from "axios"
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSpinner } from '@fortawesome/free-solid-svg-icons'
import API_BASE_URL from '../api/config'

const Register = () => {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('student')
  const [phone, setPhone] = useState('')
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleRegistration = async (e) =>{
    e.preventDefault();
    setLoading(true)
    const userData = {
      username, email, password, role, phone
    }

    try {
        // POST request to django backend
        const response = await axios.post(`${API_BASE_URL}/api/v1/register/`, userData)
        console.log("Response Data is: ", response.data)
        console.log("Registration successful")
        setErrors({})
        setSuccess(true)
    } catch(error) {
        setSuccess(false)
        setErrors(error.response.data)
        console.log("Some error occurred while registration: ", error.response.data)
    } finally {
        setLoading(false)
    }
    
  }
  return (
    <>
        <div className='container'>
            <div className="row justify-content-center">
                <div className="col-md-6 bg-light-dark p-5 rounded">
                    <h3 className='text-light text-center mb-4'>Create an Account</h3>
                    <form onSubmit={handleRegistration}>
                        <div className='mb-3'>
                            <input type="text" className='form-control' placeholder='Username' value={username} onChange={(e) => setUsername(e.target.value)} />
                            <small>{errors.username && <div className='text-danger'>{errors.username}</div>}</small>
                        </div>

                        <div className='mb-3'>
                            <input type="email" className='form-control' placeholder='Email address' value={email} onChange={(e) => setEmail(e.target.value)} />
                            <small>{errors.email && <div className='text-danger'>{errors.email}</div>}</small>
                        </div>

                        <div className='mb-3'>
                            <input type="password" className='form-control' placeholder='Set password' value={password} onChange={(e) => setPassword(e.target.value)} />
                            <small>{errors.password && <div className='text-danger'>{errors.password}</div>}</small>
                        </div>

                        <div className='mb-3'>
                            <select className='form-select' value={role} onChange={(e) => setRole(e.target.value)}>
                                <option value="student">Register as Student</option>
                                <option value="company">Register as Recruiter / Company</option>
                            </select>
                            <small>{errors.role && <div className='text-danger'>{errors.role}</div>}</small>
                        </div>

                        <div className='mb-3'>
                            <input type="text" className='form-control' placeholder='Phone Number (Optional)' value={phone} onChange={(e) => setPhone(e.target.value)} />
                            <small>{errors.phone && <div className='text-danger'>{errors.phone}</div>}</small>
                        </div>

                        {success && <div className='alert alert-success'>Registration Successful. You can now login.</div>}
                        
                        {loading ? (
                            <button type='submit' className='btn btn-info d-block mx-auto' disabled><FontAwesomeIcon icon={faSpinner} spin/>Please Wait...</button>
                        ) : (
                            <button type='submit' className='btn btn-info d-block mx-auto'>Register</button>
                        )}
                    </form>
                </div>
            </div>
        </div>
    </>
  )
}

export default Register

import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'

import { useAuth } from '../context/AuthContext'
import * as api from '../api'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const auth = useAuth()
  const navigate = useNavigate()

  async function submitForm(event) {
    event.preventDefault()
    setError("")
    setLoading(true)

    try {
      const tokens = await api.login(email, password)
      console.log('logged in', tokens)
      auth.login(tokens)
      navigate('/calendar')
    } catch (err) {
      setError(err.message)
    }

    setLoading(false)
  }

  return (
    <div className="auth-page">
      <h1>Log in</h1>

      <div className="card">
        <form onSubmit={submitForm}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          {error ? <p className="error">{error}</p> : null}

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>
      </div>

      <p>
        No account? <Link to="/register">Register</Link>
      </p>
    </div>
  )
}

export default Login

import { useState } from 'react'
import { Link } from 'react-router-dom'

import * as api from '../api'

function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [registered, setRegistered] = useState(false)

  async function onSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await api.register(email, password)
      setRegistered(true)
    } catch (err) {
      setError(err.message)
    }

    setLoading(false)
  }

  // after they sign up we swap the form out for the "go check your email" text
  if (registered) {
    return (
      <div className="auth-page">
        <h1>Check your email</h1>
        <p>
          We sent a confirmation link to {email}. Click it to activate your account, then
          log in.
        </p>
        <p>
          <Link to="/login">Back to log in</Link>
        </p>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <h1>Register</h1>

      <div className="card">
        <form onSubmit={onSubmit}>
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
              minLength={8}
              required
            />
          </label>

          {error ? <p className="error">{error}</p> : null}

          <button type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>
      </div>

      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  )
}

export default Register

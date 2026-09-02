import * as api from '../api'
import { Link, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'

function ConfirmEmail() {
  // the token comes out of the url, /confirm/<token>
  const { token } = useParams()

  const [confirmed, setConfirmed] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function confirm() {
      try {
        await api.confirmEmail(token)
        setConfirmed(true)
      } catch (err) {
        setError(err.message)
      }
      setLoading(false)
    }

    confirm()
  }, [token])

  return (
    <div className="auth-page">
      <h1>Confirm your account</h1>

      <div className="card">
        {loading ? <p>Confirming...</p> : null}

        {confirmed ? (
          <>
            <p>Your account is confirmed.</p>
            <Link to="/login">
              <button type="button">Go to log in</button>
            </Link>
          </>
        ) : null}

        {error ? <p className="error">{error}</p> : null}
      </div>
    </div>
  )
}

export default ConfirmEmail

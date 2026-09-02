import { Navigate } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'

// Sends people to the login page if they try to open a page while logged out.
function ProtectedRoute({ children }) {
  const { isLoggedIn } = useAuth()

  if (!isLoggedIn) {
    return <Navigate to="/login" />
  }

  return children
}

export default ProtectedRoute

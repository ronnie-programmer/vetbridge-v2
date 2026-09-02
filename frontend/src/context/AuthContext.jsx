import { createContext, useContext, useState } from 'react'

import * as api from '../api'

const AuthContext = createContext(null)

// Wraps the whole app so any page can find out if someone is logged in.
export function AuthProvider({ children }) {
  const [tokens, setTokens] = useState(api.getTokens())

  function login(newTokens) {
    api.saveTokens(newTokens)
    setTokens(newTokens)
  }

  async function logout() {
    const current = api.getTokens()
    if (current) {
      await api.logout(current.refresh)
    }
    api.removeTokens()
    setTokens(null)
  }

  const value = {
    isLoggedIn: tokens !== null,
    login: login,
    logout: logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}

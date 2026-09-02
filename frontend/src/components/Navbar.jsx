import { NavLink } from "react-router-dom"

import { useAuth } from "../context/AuthContext"

function Navbar() {
  const { isLoggedIn, logout } = useAuth()

  return (
    <nav className="navbar">
      <span className="brand">VetBridge</span>

      {isLoggedIn ? (
        <>
          <NavLink to="/calendar">Calendar</NavLink>
          <NavLink to="/facilities">Facility Locator</NavLink>
          <button className="logout-button" onClick={logout}>
            Log out
          </button>
        </>
      ) : (
        <>
          <NavLink to="/login">Log in</NavLink>
          <NavLink to="/register">Register</NavLink>
        </>
      )}
    </nav>
  )
}

export default Navbar

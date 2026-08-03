import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function AppNav() {
  const { profile, user } = useAuth()

  return (
    <nav className="app-nav" aria-label="Main">
      <NavLink to="/" end>
        Read
      </NavLink>
      <NavLink to="/studies">Study</NavLink>
      <NavLink to="/community">Community</NavLink>
      <NavLink to={user ? '/account' : '/auth'}>
        {profile?.display_name ? profile.display_name.split(' ')[0] : 'Account'}
      </NavLink>
    </nav>
  )
}

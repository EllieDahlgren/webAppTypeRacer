import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function AppHeader() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  return (
    <header
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        maxWidth: 800,
        margin: '0 auto',
      }}
    >
      <nav>
        <Link to="/">Lobby</Link>
      </nav>
      <span>
        <strong>{user?.username}</strong>{' '}
        <button onClick={logout}>Log out</button>
      </span>
    </header>
  )
}
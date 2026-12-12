import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import LobbyPage from './pages/LobbyPage'
import LoginPage from './pages/LoginPage'
import RacePage from './pages/RacePage'
import RegisterPage from './pages/RegisterPage'
import { useAuthStore } from './store/authStore'

export default function App() {
  const loadUser = useAuthStore((s) => s.loadUser)

  useEffect(() => {
    void loadUser()
  }, [loadUser])

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<LobbyPage />} />
        <Route path="/race/:id" element={<RacePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
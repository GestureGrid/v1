import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import AppShell from './components/AppShell'
import RouteCurtain from './components/RouteCurtain'
import Login from './screens/Login'
import Dashboard from './screens/Dashboard'
import Quiz from './screens/Quiz'
import Practice from './screens/Practice'
import { ProgressProvider } from './lib/progress'
import { getUser } from './lib/session'

function RequireUser({ children }) {
  return getUser() ? children : <Navigate to="/" replace />
}

// New page: start at the top and move focus to the content for keyboard users.
function PageReset() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <ProgressProvider>
      <BrowserRouter>
        <PageReset />
        <RouteCurtain />
        <Routes>
          <Route path="/" element={<Login />} />
          <Route
            element={
              <RequireUser>
                <AppShell />
              </RequireUser>
            }
          >
            <Route path="/home" element={<Dashboard />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/practice" element={<Practice />} />
            <Route path="/practice/:letter" element={<Practice />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ProgressProvider>
  )
}

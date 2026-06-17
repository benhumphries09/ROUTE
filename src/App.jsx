import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider, useApp } from './store/AppContext'
import Layout from './components/Layout'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import Demand from './pages/Demand'
import Planner from './pages/Planner'
import Shows from './pages/Shows'
import ShowFile from './pages/ShowFile'
import Crew from './pages/Crew'
import Marketing from './pages/Marketing'
import MapPage from './pages/Map'
import Transport from './pages/Transport'
import Connections from './pages/Connections'

function Guarded({ children }) {
  const { state } = useApp()
  if (!state.onboarded) return <Navigate to="/" replace />
  return <Layout>{children}</Layout>
}

// Connections doubles as an onboarding path (import real data → become onboarded),
// so it's reachable pre-onboard as a bare page and inside the app shell after.
function ConnectionsRoute() {
  const { state } = useApp()
  if (!state.onboarded) {
    return (
      <div className="mx-auto w-full max-w-5xl animate-fade-up px-4 py-10 text-white md:px-8">
        <Connections />
      </div>
    )
  }
  return <Layout><Connections /></Layout>
}

function Root() {
  const { state } = useApp()
  if (state.onboarded) return <Navigate to="/dashboard" replace />
  return <Onboarding />
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Root />} />
          <Route path="/dashboard" element={<Guarded><Dashboard /></Guarded>} />
          <Route path="/demand" element={<Guarded><Demand /></Guarded>} />
          <Route path="/plan" element={<Guarded><Planner /></Guarded>} />
          <Route path="/shows" element={<Guarded><Shows /></Guarded>} />
          <Route path="/show/:id" element={<Guarded><ShowFile /></Guarded>} />
          <Route path="/map" element={<Guarded><MapPage /></Guarded>} />
          <Route path="/transport" element={<Guarded><Transport /></Guarded>} />
          <Route path="/marketing" element={<Guarded><Marketing /></Guarded>} />
          <Route path="/crew" element={<Guarded><Crew /></Guarded>} />
          <Route path="/connections" element={<ConnectionsRoute />} />
          {/* Old routes consolidated into the Transport hub */}
          <Route path="/travel" element={<Navigate to="/transport" replace />} />
          <Route path="/vehicles" element={<Navigate to="/transport" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}

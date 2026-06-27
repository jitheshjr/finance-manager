// src/App.tsx
import Login from './screens/Login'
import BottomNav from './components/BottomNav'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { useApp } from './context/AppContext'
import Sidebar from './components/Sidebar'
import Dashboard   from './screens/Dashboard'
import Expenses    from './screens/Expenses'
import Income      from './screens/Income'
import Investments from './screens/Investments'
import Budget      from './screens/Budget'
import Insights    from './screens/Insights'

function AppLayout() {
  const { state, signOut } = useApp()

  if (state.loading) {
    return <div className="loading-screen">Loading your data...</div>
  }

  // No user — show login screen
  if (!state.user) {
    return <Login />
  }

  return (
    <div className="app-layout">
      <Sidebar signOut={signOut} userEmail={state.user.email} />
      <main className="main-content">
        <Routes>
          <Route path="/"            element={<Dashboard />}   />
          <Route path="/expenses"    element={<Expenses />}    />
          <Route path="/income"      element={<Income />}      />
          <Route path="/investments" element={<Investments />} />
          <Route path="/budget"      element={<Budget />}      />
          <Route path="/insights"    element={<Insights />}    />
        </Routes>
      </main>
      <BottomNav />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppLayout />
      </AppProvider>
    </BrowserRouter>
  )
}
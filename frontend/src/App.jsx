import React, { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { api, getToken, setToken } from './lib/api'
import LandingPage from './components/LandingPage'
import AuthPage from './components/AuthPage'
import BillingView from './components/BillingView'
import DashboardLayout from './components/DashboardLayout'
import ConnectorsView from './components/ConnectorsView'
import ChatView from './components/ChatView'
import TeamSettingsView from './components/TeamSettingsView'

export default function App() {
  const [booting, setBooting] = useState(true)
  const [plans, setPlans] = useState([])
  const [user, setUser] = useState(null)
  const [organization, setOrganization] = useState(null)
  const [authView, setAuthView] = useState(null) // null | 'signup' | 'login'
  const [activeTab, setActiveTab] = useState('connectors')

  useEffect(() => {
    bootstrap()
  }, [])

  async function bootstrap() {
    try {
      const plansRes = await api.getPlans()
      setPlans(plansRes.plans || [])

      if (getToken()) {
        const me = await api.me()
        setUser(me.user)
        setOrganization(me.organization)
      }
    } catch {
      setToken(null)
    } finally {
      setBooting(false)
    }
  }

  function handleAuthenticated(nextUser, nextOrg) {
    setUser(nextUser)
    setOrganization(nextOrg)
    setAuthView(null)
    // Newly subscribed/existing orgs land on connectors if empty or chat
    setActiveTab(nextOrg.subscription_status === 'active' ? 'chat' : 'billing')
  }

  function handleSubscribed(updatedOrg) {
    setOrganization(updatedOrg)
    if (updatedOrg.subscription_status === 'active') {
      setActiveTab('connectors')
    }
  }

  function handleLogout() {
    setToken(null)
    setUser(null)
    setOrganization(null)
    setAuthView(null)
  }

  if (booting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    )
  }

  // Unauthenticated flows
  if (!user || !organization) {
    if (authView) {
      return (
        <AuthPage
          initialMode={authView}
          onBack={() => setAuthView(null)}
          onAuthenticated={handleAuthenticated}
        />
      )
    }
    return (
      <LandingPage
        plans={plans}
        onGetStarted={() => setAuthView('signup')}
        onSignIn={() => setAuthView('login')}
      />
    )
  }

  // Subscription paywall gate: companies must activate a plan before connecting files / querying
  if (organization.subscription_status !== 'active') {
    return (
      <BillingView
        plans={plans}
        organization={organization}
        user={user}
        isGate
        onSubscribed={handleSubscribed}
        onLogout={handleLogout}
      />
    )
  }

  // Authenticated & subscribed workspace
  return (
    <DashboardLayout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      user={user}
      organization={organization}
      onLogout={handleLogout}
    >
      {activeTab === 'chat' && (
        <ChatView
          user={user}
          organization={organization}
          onGoConnectors={() => setActiveTab('connectors')}
        />
      )}
      {activeTab === 'connectors' && (
        <ConnectorsView user={user} onGoChat={() => setActiveTab('chat')} />
      )}
      {activeTab === 'team' && <TeamSettingsView user={user} organization={organization} />}
      {activeTab === 'billing' && (
        <BillingView
          plans={plans}
          organization={organization}
          user={user}
          onSubscribed={(updatedOrg) => setOrganization(updatedOrg)}
          onLogout={handleLogout}
        />
      )}
    </DashboardLayout>
  )
}

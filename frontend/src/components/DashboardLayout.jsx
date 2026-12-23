import React from 'react'
import {
  CreditCard,
  Database,
  LogOut,
  MessageSquare,
  Sparkles,
  Users,
} from 'lucide-react'

const NAV_ITEMS = [
  { id: 'chat', label: 'AI Assistant', icon: MessageSquare },
  { id: 'connectors', label: 'Data Connectors', icon: Database },
  { id: 'team', label: 'Team & Analytics', icon: Users },
  { id: 'billing', label: 'Billing & Plan', icon: CreditCard },
]

export default function DashboardLayout({
  activeTab,
  onSelectTab,
  user,
  organization,
  onLogout,
  children,
}) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">
              Nexus<span className="text-indigo-600">RAG</span>
            </p>
            <p className="truncate text-[11px] font-medium text-slate-500">
              {organization?.name}
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 rounded-xl bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Active Plan
            </p>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-sm font-bold capitalize text-slate-900">
                {organization?.plan_id}
              </span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                Active
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900">{user?.full_name}</p>
              <p className="truncate text-[11px] text-slate-500 capitalize">{user?.role}</p>
            </div>
            <button
              onClick={onLogout}
              title="Log out"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Mobile top nav */}
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          <span className="font-bold text-slate-900">
            Nexus<span className="text-indigo-600">RAG</span>
          </span>
          <div className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`rounded-lg p-2 ${
                    activeTab === item.id ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </button>
              )
            })}
            <button onClick={onLogout} className="rounded-lg p-2 text-slate-500">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-6 md:p-8">{children}</main>
      </div>
    </div>
  )
}

import React, { useEffect, useState } from 'react'
import {
  Activity,
  Database,
  FileCheck2,
  Loader2,
  MessageSquare,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react'
import { api } from '../lib/api'

export default function TeamSettingsView({ user, organization }) {
  const [stats, setStats] = useState(null)
  const [members, setMembers] = useState([])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('member')
  const [inviting, setInviting] = useState(false)
  const [msg, setMsg] = useState(null)

  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    loadAll()
  }, [])

  async function loadAll() {
    setLoading(true)
    try {
      const [s, t, h] = await Promise.all([api.getStats(), api.listTeam(), api.getHistory()])
      setStats(s)
      setMembers(t.members || [])
      setHistory(h.history || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function handleInvite(e) {
    e.preventDefault()
    setInviting(true)
    setMsg(null)
    try {
      await api.inviteMember({ full_name: fullName, email, password, role })
      setMsg({ type: 'success', text: `Added ${email} as ${role}.` })
      setFullName('')
      setEmail('')
      setPassword('')
      await loadAll()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    } finally {
      setInviting(false)
    }
  }

  async function handleRemove(member) {
    if (!window.confirm(`Remove ${member.email} from ${organization.name}?`)) return
    try {
      await api.removeMember(member.id)
      await loadAll()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
      </div>
    )
  }

  const statCards = [
    {
      label: 'Allowed Documents',
      value: stats?.counts?.allowed_documents ?? 0,
      sub: `${stats?.counts?.restricted_documents ?? 0} restricted`,
      icon: FileCheck2,
    },
    {
      label: 'Vector Chunks Indexed',
      value: stats?.counts?.total_chunks ?? 0,
      sub: `${stats?.counts?.connected_sources ?? 0} active sources`,
      icon: Database,
    },
    {
      label: 'AI Queries Run',
      value: stats?.counts?.total_queries ?? 0,
      sub: stats?.performance?.avg_latency_ms
        ? `avg ${stats.performance.avg_latency_ms}ms`
        : 'no latency data yet',
      icon: MessageSquare,
    },
    {
      label: 'Avg Quality Score',
      value: stats?.performance?.avg_reflection_score
        ? `${stats.performance.avg_reflection_score}/10`
        : '—',
      sub: `${stats?.counts?.team_members ?? 1} team member(s)`,
      icon: ShieldCheck,
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Team &amp; Workspace Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage members, role permissions, and audit logs for{' '}
          <strong className="text-slate-800">{organization?.name}</strong>.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((c) => {
          const Icon = c.icon
          return (
            <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {c.label}
                </p>
                <Icon className="h-4 w-4 text-indigo-600" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">{c.value}</p>
              <p className="mt-1 text-xs text-slate-500">{c.sub}</p>
            </div>
          )
        })}
      </div>

      {/* Team Members + Invite */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          <div className="flex items-center gap-2 border-b border-slate-100 px-6 py-4">
            <Users className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Workspace Members ({members.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {members.map((m) => (
              <div key={m.id} className="flex items-center justify-between px-6 py-3.5 text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{m.full_name}</p>
                  <p className="text-xs text-slate-500">{m.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                      m.role === 'admin'
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {m.role}
                  </span>
                  {isAdmin && m.id !== user.id && (
                    <button
                      onClick={() => handleRemove(m)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">Add Team Member</h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Members can ask questions over company-shared documents (admin-only files stay hidden).
          </p>

          {msg && (
            <div
              className={`mt-3 rounded-xl px-3 py-2 text-xs ${
                msg.type === 'error'
                  ? 'bg-rose-50 text-rose-700'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {msg.text}
            </div>
          )}

          <form onSubmit={handleInvite} className="mt-4 space-y-3">
            <input
              type="text"
              required
              disabled={!isAdmin}
              placeholder="Full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 disabled:bg-slate-50"
            />
            <input
              type="email"
              required
              disabled={!isAdmin}
              placeholder="colleague@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 disabled:bg-slate-50"
            />
            <input
              type="password"
              required
              minLength={6}
              disabled={!isAdmin}
              placeholder="Temporary password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 disabled:bg-slate-50"
            />
            <select
              disabled={!isAdmin}
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
            >
              <option value="member">Member (shared docs only)</option>
              <option value="admin">Admin (full access + billing)</option>
            </select>
            <button
              type="submit"
              disabled={!isAdmin || inviting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {inviting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isAdmin ? 'Create Member Account' : 'Admin Required'}
            </button>
          </form>
        </div>
      </div>

      {/* Audit Query Log */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 px-6 py-4">
          <Activity className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-semibold text-slate-900">Recent Query Audit Log</h2>
        </div>
        {history.length === 0 ? (
          <p className="px-6 py-8 text-center text-xs text-slate-500">
            No queries recorded yet. Ask a question in the AI Assistant tab!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Question</th>
                  <th className="px-6 py-3">Sources</th>
                  <th className="px-6 py-3">Quality</th>
                  <th className="px-6 py-3">Latency</th>
                  <th className="px-6 py-3">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {history.slice(0, 10).map((q) => (
                  <tr key={q.id}>
                    <td className="max-w-md truncate px-6 py-3 font-medium text-slate-800">
                      {q.query}
                    </td>
                    <td className="px-6 py-3 text-slate-600">{q.num_documents}</td>
                    <td className="px-6 py-3 font-semibold text-emerald-700">
                      {q.reflection_score != null ? `${q.reflection_score}/10` : '—'}
                    </td>
                    <td className="px-6 py-3 text-slate-600">{q.processing_time_ms}ms</td>
                    <td className="px-6 py-3 text-slate-500">
                      {q.created_at ? new Date(q.created_at).toLocaleString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Tenant isolation card */}
      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5 text-xs text-indigo-900">
        <p className="font-semibold">Dedicated Tenant Isolation</p>
        <p className="mt-1">
          Organization ID: <span className="font-mono">{organization?.id}</span> · Qdrant Vector
          Collection: <span className="font-mono">{organization?.qdrant_collection}</span>
        </p>
      </div>
    </div>
  )
}

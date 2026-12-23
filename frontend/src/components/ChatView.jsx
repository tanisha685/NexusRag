import React, { useEffect, useRef, useState } from 'react'
import {
  Bot,
  ChevronDown,
  ChevronUp,
  Clock,
  Database,
  FileText,
  Loader2,
  Lock,
  Send,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react'
import { api } from '../lib/api'

const SUGGESTIONS = [
  'What is our employee PTO and parental leave policy?',
  'How much is the home office stipend and internet reimbursement?',
  'What are our Q3 2026 revenue, ARR, and gross margin numbers?',
  'What are the top priorities on our Q4 2026 product roadmap?',
]

function renderFormattedText(text) {
  if (!text) return null
  return text.split('\n').map((line, i) => {
    if (!line.trim()) return <div key={i} className="h-2" />
    // Very lightweight bold + italic rendering
    const parts = line.split(/(\*\*[^*]+\*\*|_[^_]+_)/g)
    return (
      <p key={i} className="leading-relaxed">
        {parts.map((part, idx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={idx} className="font-semibold text-slate-900">
                {part.slice(2, -2)}
              </strong>
            )
          }
          if (part.startsWith('_') && part.endsWith('_')) {
            return (
              <em key={idx} className="text-xs text-slate-500">
                {part.slice(1, -1)}
              </em>
            )
          }
          return <span key={idx}>{part}</span>
        })}
      </p>
    )
  })
}

export default function ChatView({ user, organization, onGoConnectors }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [elapsedSec, setElapsedSec] = useState(0)
  const [deepVerify, setDeepVerify] = useState(false)
  const [stats, setStats] = useState(null)
  const [expandedSources, setExpandedSources] = useState({})
  const bottomRef = useRef(null)

  useEffect(() => {
    loadInitial()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    if (!loading) {
      setElapsedSec(0)
      return
    }
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [loading])

  async function loadInitial() {
    try {
      const [statsRes, histRes] = await Promise.all([api.getStats(), api.getHistory()])
      setStats(statsRes)
      const hist = (histRes.history || []).slice(0, 6).reverse()
      if (hist.length) {
        const rebuilt = []
        hist.forEach((h) => {
          rebuilt.push({ id: `u-${h.id}`, role: 'user', text: h.query })
          rebuilt.push({
            id: `a-${h.id}`,
            role: 'assistant',
            text: h.answer,
            sources: h.sources || [],
            reflection: h.reflection_score != null ? { score: h.reflection_score } : null,
            demo_mode: h.demo_mode,
            processing_time_ms: h.processing_time_ms,
          })
        })
        setMessages(rebuilt)
      }
    } catch (e) {
      console.error(e)
    }
  }

  async function sendQuery(textOverride) {
    const query = (textOverride ?? input).trim()
    if (!query || loading) return

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: query }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const topK = stats?.llm_mode?.startsWith('ollama:') ? 3 : 5
      const res = await api.chat({ query, top_k: topK, use_reflection: deepVerify })
      const aiMsg = {
        id: res.id || `a-${Date.now()}`,
        role: 'assistant',
        text: res.answer,
        sources: res.sources || [],
        reflection: res.reflection,
        demo_mode: res.demo_mode,
        processing_time_ms: res.processing_time_ms,
      }
      setMessages((prev) => [...prev, aiMsg])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: `Sorry, something went wrong: ${err.message}`,
          error: true,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    sendQuery()
  }

  function toggleSources(msgId) {
    setExpandedSources((prev) => ({ ...prev, [msgId]: !prev[msgId] }))
  }

  const allowedDocs = stats?.counts?.allowed_documents ?? null

  return (
    <div className="flex h-[calc(100vh-5rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Chat Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900">
              {organization?.name} AI Assistant
            </h1>
            <p className="text-xs text-slate-500">
              Searching {allowedDocs ?? '…'} allowed doc(s) in isolated collection{' '}
              <span className="font-mono">{organization?.qdrant_collection}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setDeepVerify((v) => !v)}
            title="Run a second LLM pass to grade the answer (slower on local CPU)"
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium transition ${
              deepVerify
                ? 'bg-indigo-100 text-indigo-700'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <ShieldCheck className="h-3 w-3" />
            {deepVerify ? 'Deep Verify: ON' : 'Fast Mode'}
          </button>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
            <Lock className="h-3 w-3" />
            {user?.role === 'admin' ? 'Admin scope (all docs)' : 'Member scope (shared docs)'}
          </span>
          {stats?.llm_mode && stats.llm_mode !== 'demo_extractive' ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-700">
              {stats.llm_mode.startsWith('ollama:')
                ? `Free Local · ${stats.llm_model}`
                : stats.llm_mode === 'claude'
                ? 'Claude Live'
                : stats.llm_model || stats.llm_mode}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-800">
              Demo Synthesis (Real Qdrant)
            </span>
          )}
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        {messages.length === 0 ? (
          <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Bot className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              Ask anything about your company&apos;s documents
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Every answer is grounded in your allowed files with exact citations and quality
              scoring.
            </p>

            {allowedDocs === 0 ? (
              <button
                onClick={onGoConnectors}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Database className="h-4 w-4" />
                Connect Your Company Files First
              </button>
            ) : (
              <div className="mt-6 grid w-full gap-2.5 sm:grid-cols-2">
                {SUGGESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendQuery(q)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    <Sparkles className="h-4 w-4" />
                  </div>
                )}

                <div className={`max-w-[85%] ${msg.role === 'user' ? 'order-first' : ''}`}>
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm ${
                      msg.role === 'user'
                        ? 'rounded-tr-sm bg-indigo-600 text-white'
                        : msg.error
                        ? 'rounded-tl-sm border border-rose-200 bg-rose-50 text-rose-700'
                        : 'rounded-tl-sm border border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    {msg.role === 'user' ? msg.text : <div className="space-y-1.5">{renderFormattedText(msg.text)}</div>}
                  </div>

                  {/* Metadata & Citations */}
                  {msg.role === 'assistant' && !msg.error && (
                    <div className="mt-2 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        {msg.reflection?.score != null && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                            <ShieldCheck className="h-3 w-3" />
                            Quality {msg.reflection.score}/10
                          </span>
                        )}
                        {msg.processing_time_ms != null && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5">
                            <Clock className="h-3 w-3" />
                            {msg.processing_time_ms}ms
                          </span>
                        )}
                        {msg.sources?.length > 0 && (
                          <button
                            onClick={() => toggleSources(msg.id)}
                            className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700 hover:bg-indigo-100"
                          >
                            <FileText className="h-3 w-3" />
                            {msg.sources.length} Source{msg.sources.length > 1 ? 's' : ''}
                            {expandedSources[msg.id] ? (
                              <ChevronUp className="h-3 w-3" />
                            ) : (
                              <ChevronDown className="h-3 w-3" />
                            )}
                          </button>
                        )}
                      </div>

                      {expandedSources[msg.id] && msg.sources?.length > 0 && (
                        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
                          {msg.sources.map((src, idx) => (
                            <div
                              key={src.id || idx}
                              className="rounded-lg bg-slate-50 p-2.5 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-slate-800">
                                  [{idx + 1}] {src.title || src.filename}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  {src.access_level === 'admin_only' && (
                                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                      Admin
                                    </span>
                                  )}
                                  <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                                    score {Number(src.score).toFixed(2)}
                                  </span>
                                </div>
                              </div>
                              {src.content && (
                                <p className="mt-1.5 line-clamp-3 text-slate-600">
                                  {src.content}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-700">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-600">
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                  <span>
                    {deepVerify
                      ? 'Searching docs, generating & verifying answer'
                      : 'Searching company docs & generating answer'}
                    … <span className="font-mono text-xs text-slate-400">({elapsedSec}s)</span>
                  </span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input box */}
      <form onSubmit={handleSubmit} className="border-t border-slate-100 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center gap-2 rounded-2xl border border-slate-300 bg-white p-1.5 shadow-sm focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about your company's allowed documents..."
            className="flex-1 bg-transparent px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  )
}

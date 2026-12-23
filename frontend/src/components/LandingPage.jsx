import React from 'react'
import {
  ArrowRight,
  Building2,
  Check,
  Database,
  FileSearch,
  Lock,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'

const FEATURES = [
  {
    icon: Database,
    title: 'Connect Any File Database',
    desc: 'Grant read-only access to Google Drive, Notion, Slack, Confluence, AWS S3, PostgreSQL, or upload entire local folders.',
  },
  {
    icon: Lock,
    title: 'Strict Tenant & Role Isolation',
    desc: 'Every company gets its own isolated Qdrant vector collection. Admins toggle file access ON/OFF and restrict confidential docs.',
  },
  {
    icon: FileSearch,
    title: 'Instant Cited Answers',
    desc: 'Semantic vector search + re-ranking retrieves the exact paragraphs across your docs and returns verifiable citations.',
  },
  {
    icon: Sparkles,
    title: 'Agentic Self-Reflection',
    desc: 'Powered by LangGraph and Anthropic Claude, every response is scored for grounding and accuracy before reaching your team.',
  },
  {
    icon: ShieldCheck,
    title: 'Instant Revocation',
    desc: 'Turn off access to any file or disconnect a source—its vector embeddings are immediately purged from the live AI index.',
  },
  {
    icon: Zap,
    title: 'Full Audit & Analytics',
    desc: 'Track ingested chunks, connected sources, query latency, quality scores, and team activity inside one clean console.',
  },
]

const STEPS = [
  {
    num: '01',
    title: 'Create your company workspace',
    desc: 'Sign up your organization and pick a plan to unlock your isolated AI environment.',
  },
  {
    num: '02',
    title: 'Connect & approve your files',
    desc: 'Link Google Drive, Notion, Slack, databases, or upload local folders—choosing exactly which files the AI can read.',
  },
  {
    num: '03',
    title: 'Ask anything with citations',
    desc: 'Your team queries company knowledge in natural language and receives grounded answers with source links.',
  },
]

export default function LandingPage({ onGetStarted, onSignIn, plans }) {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Nexus<span className="text-indigo-600">RAG</span>
            </span>
          </div>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#how-it-works" className="hover:text-slate-900">
              How it works
            </a>
            <a href="#features" className="hover:text-slate-900">
              Features
            </a>
            <a href="#pricing" className="hover:text-slate-900">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={onSignIn}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Sign in
            </button>
            <button
              onClick={onGetStarted}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Start free setup
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-indigo-50/70 via-white to-white">
        <div className="mx-auto max-w-7xl px-6 pb-20 pt-20 text-center md:pt-28">
          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700">
            <Building2 className="h-3.5 w-3.5" />
            Enterprise Multi-Tenant RAG Platform
          </div>
          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
            Turn your company&apos;s private files into an{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              instant AI expert
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
            Connect Google Drive, Notion, Slack, databases, or local folders—grant access only to
            the files you choose—and let your team ask questions and get cited, verified answers
            in seconds.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={onGetStarted}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700"
            >
              Create Company Workspace
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={onSignIn}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <MessageSquare className="h-4 w-4" />
              Sign in to Dashboard
            </button>
          </div>

          {/* Product preview card */}
          <div className="mx-auto mt-16 max-w-4xl rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-200/70">
            <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="ml-3 text-xs font-medium text-slate-400">
                app.nexusrag.ai — Acme Corp Workspace (Isolated Qdrant Index)
              </span>
            </div>
            <div className="grid gap-4 p-6 text-left md:grid-cols-3">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Connected Sources
                </p>
                <ul className="mt-3 space-y-2.5 text-sm">
                  <li className="flex items-center justify-between">
                    <span className="font-medium text-slate-800">Google Drive</span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                      Allowed
                    </span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span className="font-medium text-slate-800">Notion Wiki</span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                      Allowed
                    </span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span className="font-medium text-slate-800">AWS S3 Vault</span>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                      Admin only
                    </span>
                  </li>
                </ul>
              </div>
              <div className="space-y-3 rounded-xl border border-slate-100 bg-white p-4 md:col-span-2">
                <div className="ml-auto max-w-md rounded-2xl rounded-tr-sm bg-indigo-600 px-4 py-2.5 text-sm text-white">
                  What is our parental leave policy and home office stipend?
                </div>
                <div className="rounded-2xl rounded-tl-sm bg-slate-50 p-4 text-sm text-slate-700">
                  <p className="leading-relaxed">
                    Primary caregivers receive <strong>16 weeks</strong> of fully paid parental leave
                    and secondary caregivers receive <strong>8 weeks</strong> [1]. New hires also
                    receive a <strong>$1,200</strong> one-time home office stipend plus{' '}
                    <strong>$60/month</strong> internet reimbursement [2].
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-md bg-white px-2 py-1 font-medium text-indigo-700 ring-1 ring-indigo-100">
                      [1] Employee_PTO_Policy_2026.md
                    </span>
                    <span className="rounded-md bg-white px-2 py-1 font-medium text-indigo-700 ring-1 ring-indigo-100">
                      [2] Remote_Work_Guide.md
                    </span>
                    <span className="rounded-md bg-emerald-50 px-2 py-1 font-medium text-emerald-700">
                      Reflection: 9.2/10
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-6 py-20">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Live in three simple steps
          </h2>
          <p className="mt-3 text-slate-600">
            Built for teams that want full control over what their AI can and cannot read.
          </p>
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {STEPS.map((s) => (
            <div
              key={s.num}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <span className="text-sm font-bold text-indigo-600">{s.num}</span>
              <h3 className="mt-3 text-lg font-semibold text-slate-900">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-y border-slate-100 bg-slate-50/70 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Everything companies need for safe internal AI
            </h2>
            <p className="mt-3 text-slate-600">
              Powered by FastAPI, LangGraph, Sentence-Transformers, Qdrant, Redis, and Claude.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:shadow-md"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-7xl px-6 py-20">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Simple, transparent pricing
          </h2>
          <p className="mt-3 text-slate-600">
            Pick a plan after signup. Demo billing lets you activate any tier instantly.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-2xl border p-8 ${
                plan.popular
                  ? 'border-indigo-500 bg-white shadow-xl shadow-indigo-100 ring-1 ring-indigo-500'
                  : 'border-slate-200 bg-white shadow-sm'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-6 rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">
                  Most popular
                </span>
              )}
              <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
              <p className="mt-1 text-sm text-slate-600">{plan.tagline}</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-slate-900">
                  ${Math.round(plan.monthly_price_cents / 100)}
                </span>
                <span className="text-sm text-slate-500">/month</span>
              </div>
              <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-700">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={onGetStarted}
                className={`mt-8 w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  plan.popular
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                Get started with {plan.name}
              </button>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-sm text-slate-500 sm:flex-row">
          <p className="font-semibold text-slate-700">NexusRAG Enterprise</p>
          <p>Multi-tenant RAG SaaS · FastAPI · LangGraph · Qdrant · Redis · Claude</p>
        </div>
      </footer>
    </div>
  )
}

import React, { useEffect, useState } from 'react'
import {
  Check,
  CreditCard,
  FileText,
  Loader2,
  Lock,
  LogOut,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { api } from '../lib/api'

function formatMoney(cents) {
  return `$${(cents / 100).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
}

export default function BillingView({
  plans,
  organization,
  user,
  isGate = false,
  onSubscribed,
  onLogout,
}) {
  const [cycle, setCycle] = useState('monthly')
  const [selectedPlan, setSelectedPlan] = useState('pro')
  const [cardholderName, setCardholderName] = useState(user?.full_name || '')
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242')
  const [expMonth, setExpMonth] = useState('12')
  const [expYear, setExpYear] = useState('2028')
  const [cvc, setCvc] = useState('424')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [subscription, setSubscription] = useState(null)
  const [invoices, setInvoices] = useState([])

  useEffect(() => {
    if (!isGate) {
      loadBilling()
    }
  }, [isGate])

  async function loadBilling() {
    try {
      const [subRes, invRes] = await Promise.all([api.getSubscription(), api.getInvoices()])
      setSubscription(subRes.subscription)
      setInvoices(invRes.invoices || [])
      if (subRes.plan_id && subRes.plan_id !== 'none') {
        setSelectedPlan(subRes.plan_id)
      }
      if (subRes.billing_cycle) {
        setCycle(subRes.billing_cycle)
      }
    } catch (e) {
      console.error(e)
    }
  }

  const activePlanObj = plans.find((p) => p.id === selectedPlan) || plans[1] || plans[0]
  const displayPriceCents = activePlanObj
    ? cycle === 'annual'
      ? activePlanObj.annual_price_cents * 12
      : activePlanObj.monthly_price_cents
    : 0

  async function handleCheckout(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)
    try {
      const res = await api.checkout({
        plan_id: selectedPlan,
        billing_cycle: cycle,
        cardholder_name: cardholderName,
        card_number: cardNumber,
        exp_month: expMonth,
        exp_year: expYear,
        cvc,
      })
      setSuccess(res.message)
      if (!isGate) {
        await loadBilling()
      }
      if (onSubscribed) {
        onSubscribed(res.organization)
      }
    } catch (err) {
      setError(err.message || 'Payment failed')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleCancel() {
    if (!window.confirm('Cancel your active subscription? Access to the AI workspace will pause.')) return
    setError('')
    try {
      await api.cancelSubscription()
      setSuccess('Subscription canceled.')
      await loadBilling()
      if (onSubscribed) {
        onSubscribed({ ...organization, subscription_status: 'canceled' })
      }
    } catch (err) {
      setError(err.message)
    }
  }

  const content = (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {isGate
              ? `Activate ${organization?.name}'s Workspace`
              : 'Billing & Subscription'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isGate
              ? 'Choose a plan to unlock your isolated vector database, connectors, and AI chat.'
              : 'Manage your plan, payment method, and invoice history.'}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-sm font-medium shadow-sm">
          <button
            type="button"
            onClick={() => setCycle('monthly')}
            className={`rounded-lg px-3.5 py-1.5 transition ${
              cycle === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setCycle('annual')}
            className={`rounded-lg px-3.5 py-1.5 transition ${
              cycle === 'annual' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Annual <span className="ml-1 text-xs opacity-90">(Save ~20%)</span>
          </button>
        </div>
      </div>

      {/* Plan selection cards */}
      <div className="grid gap-5 lg:grid-cols-3">
        {plans.map((plan) => {
          const isSelected = selectedPlan === plan.id
          const isCurrent =
            organization?.subscription_status === 'active' && organization?.plan_id === plan.id
          const unitPrice =
            cycle === 'annual' ? plan.annual_price_cents : plan.monthly_price_cents

          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => setSelectedPlan(plan.id)}
              className={`relative flex flex-col rounded-2xl border p-6 text-left transition ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-600/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-2.5 right-4 rounded-full bg-indigo-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  Recommended
                </span>
              )}
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                {isCurrent && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                    Current
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500">{plan.tagline}</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-slate-900">
                  {formatMoney(unitPrice)}
                </span>
                <span className="text-xs text-slate-500">/mo</span>
              </div>
              {cycle === 'annual' && (
                <p className="mt-0.5 text-xs text-indigo-600">
                  Billed {formatMoney(unitPrice * 12)}/year
                </p>
              )}
              <ul className="mt-4 space-y-2 text-xs text-slate-700">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </button>
          )
        })}
      </div>

      {/* Simulated Stripe Checkout Box */}
      <div className="grid gap-6 lg:grid-cols-5">
        <form
          onSubmit={handleCheckout}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3"
        >
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-semibold text-slate-900">Payment Details</h2>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Simulated Checkout (No real charge)
            </span>
          </div>

          {user?.role !== 'admin' && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Only workspace admins can update billing or change subscription plans.
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {success}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Cardholder Name
              </label>
              <input
                type="text"
                required
                disabled={user?.role !== 'admin'}
                value={cardholderName}
                onChange={(e) => setCardholderName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Card Number (pre-filled with test card)
              </label>
              <input
                type="text"
                required
                disabled={user?.role !== 'admin'}
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="4242 4242 4242 4242"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Exp Month</label>
                <input
                  type="text"
                  required
                  maxLength={2}
                  disabled={user?.role !== 'admin'}
                  value={expMonth}
                  onChange={(e) => setExpMonth(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Exp Year</label>
                <input
                  type="text"
                  required
                  maxLength={4}
                  disabled={user?.role !== 'admin'}
                  value={expYear}
                  onChange={(e) => setExpYear(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">CVC</label>
                <input
                  type="text"
                  required
                  maxLength={4}
                  disabled={user?.role !== 'admin'}
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 disabled:bg-slate-50"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || user?.role !== 'admin'}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              Pay {formatMoney(displayPriceCents)} &amp; Unlock {activePlanObj?.name} Workspace
            </button>
          </div>
        </form>

        {/* Order summary / active sub */}
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <h3 className="text-sm font-semibold text-slate-900">Order Summary</h3>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Plan</span>
                <span className="font-semibold text-slate-900">{activePlanObj?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Billing cycle</span>
                <span className="capitalize text-slate-900">{cycle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Workspace</span>
                <span className="truncate pl-4 text-slate-900">{organization?.name}</span>
              </div>
              <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-bold">
                <span>Total due today</span>
                <span>{formatMoney(displayPriceCents)}</span>
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              In production this connects to Stripe Checkout. Demo mode immediately activates your
              workspace and creates a real invoice record in SQLite.
            </p>
          </div>

          {!isGate && subscription && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Active Method
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-900">
                    {subscription.card_brand} •••• {subscription.card_last4}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    subscription.status === 'active'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {subscription.status}
                </span>
              </div>
              {subscription.status === 'active' && user?.role === 'admin' && (
                <button
                  onClick={handleCancel}
                  className="mt-4 text-xs font-medium text-rose-600 hover:underline"
                >
                  Cancel subscription
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Invoices table */}
      {!isGate && invoices.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 px-6 py-4">
            <FileText className="h-4 w-4 text-slate-500" />
            <h2 className="text-sm font-semibold text-slate-900">Invoice History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Invoice</th>
                  <th className="px-6 py-3">Description</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-6 py-3 font-mono text-xs text-slate-700">
                      {inv.invoice_number}
                    </td>
                    <td className="px-6 py-3 text-slate-800">{inv.description}</td>
                    <td className="px-6 py-3 text-slate-500">
                      {inv.created_at ? new Date(inv.created_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-6 py-3 font-semibold text-slate-900">
                      {formatMoney(inv.amount_cents)}
                    </td>
                    <td className="px-6 py-3">
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )

  if (!isGate) return content

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-bold text-slate-900">
              Nexus<span className="text-indigo-600">RAG</span>
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-slate-600">{user?.email}</span>
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">{content}</main>
    </div>
  )
}

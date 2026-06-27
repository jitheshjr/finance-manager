// src/screens/Budget.tsx

import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { filterByMonth, currentMonth } from '../services/dateFilter'
import { checkBudgets } from '../services/budgetChecker'
import type { ExpenseCategory } from '../types'

// All categories a user can set a budget for
const ALL_CATEGORIES: ExpenseCategory[] = [
  'rent', 'electricity', 'food', 'transport',
  'internet', 'phone', 'health', 'entertainment', 'clothing', 'misc'
]

export default function Budget() {
  const { state, setBudget } = useApp()

  const [selectedMonth, setSelectedMonth] = useState(currentMonth())

  // Form state — for adding/editing a budget limit
  const [formCategory, setFormCategory] = useState<ExpenseCategory>('food')
  const [formLimit, setFormLimit]       = useState<string>('')
  const [submitting, setSubmitting]     = useState(false)

  // Filter transactions to selected month
  const monthTxns = useMemo(
    () => filterByMonth(state.transactions, selectedMonth),
    [state.transactions, selectedMonth]
  )

  // Filter budget limits to selected month
  const monthBudgets = useMemo(
    () => state.budgetLimits.filter(b => b.month === selectedMonth),
    [state.budgetLimits, selectedMonth]
  )

  // Run budgetChecker — returns BudgetStatus[] with spent, limit, usedPct, status
  const budgetStatuses = useMemo(
    () => checkBudgets(monthTxns, monthBudgets),
    [monthTxns, monthBudgets]
  )

  // Categories that don't have a budget set yet — shown in the dropdown
  const unbudgetedCategories = ALL_CATEGORIES.filter(
    cat => !monthBudgets.some(b => b.category === cat)
  )

  async function handleSubmit() {
    const parsed = parseFloat(formLimit)
    if (!parsed || parsed <= 0) {
      alert('Please enter a valid limit amount')
      return
    }

    setSubmitting(true)

    // setBudget comes from AppContext — it upserts to Supabase
    // and dispatches SET_BUDGET to update local state
    await setBudget({
      category: formCategory,
      limit_amount: parsed,
      month: selectedMonth,
    })

    setFormLimit('')
    setSubmitting(false)
  }

  return (
    <div>
      <h1 className="page-title">Budget</h1>

      {/* ── Set budget form ────────────────────────────── */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'var(--space-4)'
        }}>
          <p style={{ fontWeight: '600' }}>Set Budget Limit</p>
          <input
            className="form-input"
            type="month"
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
            style={{ width: 'auto' }}
          />
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-end' }}>

          {/* Category dropdown */}
          <div className="form-group" style={{ flex: 2, marginBottom: 0 }}>
            <label className="form-label">Category</label>
            <select
              className="form-input"
              value={formCategory}
              onChange={e => setFormCategory(e.target.value as ExpenseCategory)}
            >
              {ALL_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>
                  {capitalize(cat)}
                  {monthBudgets.some(b => b.category === cat) ? ' (set)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Limit amount */}
          <div className="form-group" style={{ flex: 2, marginBottom: 0 }}>
            <label className="form-label">Monthly Limit (₹)</label>
            <input
              className="form-input"
              type="number"
              placeholder="e.g. 5000"
              value={formLimit}
              onChange={e => setFormLimit(e.target.value)}
              min="0"
            />
          </div>

          {/* Submit button */}
          <div style={{ flex: 1 }}>
            <button
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={submitting}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {submitting ? 'Saving...' : 'Set'}
            </button>
          </div>

        </div>

        {unbudgetedCategories.length > 0 && (
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: 'var(--space-3)' }}>
            {unbudgetedCategories.length} categor{unbudgetedCategories.length === 1 ? 'y' : 'ies'} without a budget:
            {' '}{unbudgetedCategories.map(capitalize).join(', ')}
          </p>
        )}
      </div>

      {/* ── Budget progress bars ───────────────────────── */}
      <div className="card">
        <p style={{ fontWeight: '600', marginBottom: 'var(--space-5)' }}>
          Spending vs Budget — {formatMonth(selectedMonth)}
        </p>

        {budgetStatuses.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">No budgets set for this month</p>
            <p>Use the form above to set a spending limit per category</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            {budgetStatuses.map(bs => (
              <div key={bs.category} className="budget-bar-wrap">

                {/* Category name + amounts */}
                <div className="budget-bar-header">
                  <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>
                    {capitalize(bs.category)}
                  </span>
                  <span style={{ color: statusColor(bs.status) }}>
                    {formatINR(bs.spent)} / {formatINR(bs.limit)}
                  </span>
                </div>

                {/* Progress bar track */}
                <div className="budget-bar-track">
                  <div
                    className={`budget-bar-fill ${bs.status}`}
                    style={{ width: `${Math.min(bs.usedPct, 100)}%` }}
                    // Math.min caps at 100% so bar doesn't overflow
                  />
                </div>

                {/* Status row — % used + money left or over */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: 'var(--space-1)',
                  fontSize: '12px',
                }}>
                  <span style={{ color: statusColor(bs.status) }}>
                    {bs.usedPct}% used
                  </span>
                  <span style={{ color: bs.left >= 0 ? 'var(--text-muted)' : 'var(--color-expense)' }}>
                    {bs.left >= 0
                      ? `${formatINR(bs.left)} left`
                      : `${formatINR(Math.abs(bs.left))} over budget`
                    }
                  </span>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}

function formatINR(amount: number): string {
  return '₹' + Math.abs(amount).toLocaleString('en-IN')
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

// Returns the CSS variable color for each budget status
function statusColor(status: 'safe' | 'warning' | 'danger'): string {
  if (status === 'danger')  return 'var(--color-expense)'
  if (status === 'warning') return 'var(--color-warning)'
  return 'var(--color-income)'
}

// Formats "2026-06" → "June 2026" for the heading
function formatMonth(month: string): string {
  const [year, m] = month.split('-')
  const date = new Date(parseInt(year), parseInt(m) - 1, 1)
  return date.toLocaleString('en-IN', { month: 'long', year: 'numeric' })
}
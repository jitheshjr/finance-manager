// src/screens/Investments.tsx

import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { filterByMonth, currentMonth } from '../services/dateFilter'
import { calcMonthSummary } from '../services/monthCalc'

export default function Investments() {
  const { state, deleteTransaction } = useApp()

  const [selectedMonth, setSelectedMonth] = useState(currentMonth())

  // All transactions for selected month
  const monthTxns = useMemo(
    () => filterByMonth(state.transactions, selectedMonth),
    [state.transactions, selectedMonth]
  )

  // Investment transactions only
  const investTxns = useMemo(
    () => monthTxns.filter(t => t.kind === 'investment'),
    [monthTxns]
  )

  // Sorted newest first
  const sorted = useMemo(
    () => [...investTxns].sort((a, b) => b.date.localeCompare(a.date)),
    [investTxns]
  )

  // Total invested this month
  const totalInvested = useMemo(
    () => investTxns.reduce((sum, t) => sum + t.amount, 0),
    [investTxns]
  )

  // We need income to calculate investment % of income
  // calcMonthSummary gives us the income figure from the same month
  const summary = useMemo(
    () => calcMonthSummary(monthTxns),
    [monthTxns]
  )

  // Investment % of income — the key metric on this screen
  // If no income logged yet, shows 0
  const investmentPct = summary.income > 0
    ? (totalInvested / summary.income) * 100
    : 0

  // Breakdown by investment category — SIP, stocks, etc.
  const byCategory = useMemo(() => {
    const map: Record<string, number> = {}
    investTxns.forEach(t => {
      map[t.category] = (map[t.category] ?? 0) + t.amount
    })
    return Object.entries(map)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
  }, [investTxns])

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this investment entry?')) return
    await deleteTransaction(id)
  }

  return (
    <div>
      <h1 className="page-title">Investments</h1>

      {/* ── Month selector + summary ───────────────────── */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'var(--space-4)'
        }}>
          <p style={{ fontWeight: '600' }}>Monthly Summary</p>
          <input
            className="form-input"
            type="month"
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
            style={{ width: 'auto' }}
          />
        </div>

        {/* Two big numbers side by side */}
        <div style={{ display: 'flex', gap: 'var(--space-4)', marginBottom: 'var(--space-5)' }}>

          {/* Total invested */}
          <div style={{
            flex: 1,
            background: 'var(--bg-input)',
            borderRadius: 'var(--radius-sm)',
            padding: 'var(--space-4)',
            borderLeft: '4px solid var(--color-invest)'
          }}>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: 'var(--space-1)' }}>
              Total Invested
            </p>
            <p style={{ fontSize: '26px', fontWeight: '700', color: 'var(--color-invest)' }}>
              {formatINR(totalInvested)}
            </p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: 'var(--space-1)' }}>
              this month
            </p>
          </div>

          {/* % of income */}
          <div style={{
            flex: 1,
            background: 'var(--bg-input)',
            borderRadius: 'var(--radius-sm)',
            padding: 'var(--space-4)',
            borderLeft: '4px solid ' + pctColor(investmentPct)
          }}>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: 'var(--space-1)' }}>
              % of Income
            </p>
            <p style={{ fontSize: '26px', fontWeight: '700', color: pctColor(investmentPct) }}>
              {investmentPct.toFixed(1)}%
            </p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: 'var(--space-1)' }}>
              {pctMessage(investmentPct)}
            </p>
          </div>

        </div>

        {/* Income reference — so the % makes sense in context */}
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          Based on {formatINR(summary.income)} income this month
          {summary.income === 0 && ' — add income on the Expenses screen'}
        </p>

        {/* Category breakdown */}
        {byCategory.length > 0 && (
          <div style={{ marginTop: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: 'var(--space-1)' }}>
              Breakdown
            </p>
            {byCategory.map(({ category, amount }) => (
              <div
                key={category}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: 'var(--space-3) var(--space-4)',
                  background: 'var(--bg-input)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                <p style={{ fontSize: '14px', color: 'var(--text-primary)' }}>
                  {capitalize(category)}
                </p>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-invest)' }}>
                    {formatINR(amount)}
                  </p>
                  {summary.income > 0 && (
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {((amount / summary.income) * 100).toFixed(1)}% of income
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Investment list ────────────────────────────── */}
      <div className="card">
        <p style={{ fontWeight: '600', marginBottom: 'var(--space-4)' }}>
          All Investments This Month
        </p>

        {sorted.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">No investments this month</p>
            <p>Add an investment from the Expenses screen</p>
          </div>
        ) : (
          <div className="txn-list">
            {sorted.map(txn => (
              <div key={txn.id} className="txn-row">
                <div>
                  <p className="txn-category">{capitalize(txn.category)}</p>
                  {txn.note && <p className="txn-note">{txn.note}</p>}
                  <p className="txn-date">{txn.date}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <div style={{ textAlign: 'right' }}>
                    <p className="txn-amount investment">
                      {formatINR(txn.amount)}
                    </p>
                    {summary.income > 0 && (
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {((txn.amount / summary.income) * 100).toFixed(1)}% of income
                      </p>
                    )}
                  </div>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleDelete(txn.id)}
                    style={{ padding: 'var(--space-1) var(--space-3)', fontSize: '12px' }}
                  >
                    Delete
                  </button>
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
  return '₹' + amount.toLocaleString('en-IN')
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

// Color based on investment % of income
// Target is 20%+ — same principle as savings rate
function pctColor(pct: number): string {
  if (pct >= 20) return 'var(--color-income)'    // green — great
  if (pct >= 10) return 'var(--color-warning)'   // amber — okay
  return 'var(--color-invest)'                   // purple — neutral, just starting
}

function pctMessage(pct: number): string {
  if (pct >= 30) return 'Excellent discipline'
  if (pct >= 20) return 'On track — great habit'
  if (pct >= 10) return 'Good start — aim for 20%'
  if (pct > 0)   return 'Keep building this habit'
  return 'Nothing invested yet'
}
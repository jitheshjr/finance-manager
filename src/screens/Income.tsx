// src/screens/Income.tsx

import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { filterByMonth, currentMonth } from '../services/dateFilter'

export default function Income() {
  const { state, deleteTransaction } = useApp()

  const [selectedMonth, setSelectedMonth] = useState(currentMonth())

  // Filter to selected month, then filter to income only
  const monthTxns = useMemo(
    () => filterByMonth(state.transactions, selectedMonth),
    [state.transactions, selectedMonth]
  )

  const incomeTxns = useMemo(
    () => monthTxns.filter(t => t.kind === 'income'),
    [monthTxns]
  )

  // Sort newest first
  const sorted = useMemo(
    () => [...incomeTxns].sort((a, b) => b.date.localeCompare(a.date)),
    [incomeTxns]
  )

  // Total income this month
  const total = useMemo(
    () => incomeTxns.reduce((sum, t) => sum + t.amount, 0),
    [incomeTxns]
  )

  // Break down total by category — e.g. Salary ₹45,000 | Freelance ₹8,000
  const byCategory = useMemo(() => {
    const map: Record<string, number> = {}
    incomeTxns.forEach(t => {
      map[t.category] = (map[t.category] ?? 0) + t.amount
    })
    // Convert to array, sorted by amount descending
    return Object.entries(map)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
  }, [incomeTxns])

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this income entry?')) return
    await deleteTransaction(id)
  }

  return (
    <div>
      <h1 className="page-title">Income</h1>

      {/* ── Month selector + total ─────────────────────── */}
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

        {/* Total income — big number */}
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: 'var(--space-1)' }}>
          Total Income
        </p>
        <p style={{ fontSize: '36px', fontWeight: '700', color: 'var(--color-income)', marginBottom: 'var(--space-4)' }}>
          {formatINR(total)}
        </p>

        {/* Category breakdown */}
        {byCategory.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            No income logged this month
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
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
                <p style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-income)' }}>
                  {formatINR(amount)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Income transaction list ────────────────────── */}
      <div className="card">
        <p style={{ fontWeight: '600', marginBottom: 'var(--space-4)' }}>
          All Income This Month
        </p>

        {sorted.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">No income this month</p>
            <p>Add income from the Expenses screen</p>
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
                  <p className="txn-amount income">
                    +{formatINR(txn.amount)}
                  </p>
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
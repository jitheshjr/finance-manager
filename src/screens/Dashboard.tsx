// src/screens/Dashboard.tsx

import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { filterByMonth, currentMonth, filterByToday } from '../services/dateFilter'
import { calcMonthSummary } from '../services/monthCalc'
import { calcYearlySummary } from '../services/monthCalc'
import type { Transaction } from '../types'

export default function Dashboard() {
  const { state } = useApp()
  const { transactions } = state

  const month = currentMonth()
  const year  = new Date().getFullYear()

  const monthTxns = useMemo(
    () => filterByMonth(transactions, month),
    [transactions, month]
  )

  const summary = useMemo(
    () => calcMonthSummary(monthTxns),
    [monthTxns]
  )

  const yearlySummary = useMemo(
    () => calcYearlySummary(transactions, year),
    [transactions, year]
  )

  const todayTxns = useMemo(
    () => filterByToday(transactions),
    [transactions]
  )

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>

      {/* ── Monthly summary cards ──────────────────────── */}
      <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: 'var(--space-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        This month
      </p>

      <div className="summary-grid" style={{ marginBottom: 'var(--space-6)' }}>

        <div className="summary-card">
          <p className="label">
            <span className="metric-dot" style={{ background: 'var(--color-income)' }} />
            Income
          </p>
          <p className="amount">{formatINR(summary.income)}</p>
          <p className="sub">this month</p>
        </div>

        <div className="summary-card">
          <p className="label">
            <span className="metric-dot" style={{ background: 'var(--color-expense)' }} />
            Expenses
          </p>
          <p className="amount">{formatINR(summary.expenses)}</p>
          <p className="sub">this month</p>
        </div>

        <div className="summary-card">
          <p className="label">
            <span className="metric-dot" style={{ background: 'var(--color-invest)' }} />
            Invested
          </p>
          <p className="amount">{formatINR(summary.invested)}</p>
          <p className="sub">{summary.investmentPct.toFixed(1)}% of income</p>
        </div>

        <div className="summary-card">
          <p className="label">
            <span className="metric-dot" style={{
              background: summary.discretionaryLeft >= 0
                ? 'var(--color-income)'
                : 'var(--color-expense)'
            }} />
            {summary.discretionaryLeft >= 0 ? 'Money Left' : 'Overspent'}
          </p>
          <p className="amount" style={{
            color: summary.discretionaryLeft >= 0
              ? 'var(--color-income)'
              : 'var(--color-expense)'
          }}>
            {summary.discretionaryLeft >= 0
              ? formatINR(summary.discretionaryLeft)
              : `−${formatINR(Math.abs(summary.discretionaryLeft))}`
            }
          </p>
          <p className="sub">
            {summary.discretionaryLeft >= 0 ? 'under budget' : 'over budget'}
          </p>
        </div>

      </div>

      {/* ── Savings rate ───────────────────────────────── */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: 'var(--space-1)' }}>
              Savings Rate
            </p>
            <p style={{ fontSize: '32px', fontWeight: '700', color: savingsColor(summary.savingsRate) }}>
              {summary.savingsRate.toFixed(1)}%
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              {savingsMessage(summary.savingsRate)}
            </p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: 'var(--space-1)' }}>
              Target: 20% or more
            </p>
          </div>
        </div>
      </div>

      {/* ── Yearly overview ────────────────────────────── */}
      <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: 'var(--space-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {year} — year so far ({yearlySummary.monthsTracked} month{yearlySummary.monthsTracked !== 1 ? 's' : ''} tracked)
      </p>

      <div className="summary-grid" style={{ marginBottom: 'var(--space-6)' }}>

        <div className="summary-card">
          <p className="label">
            <span className="metric-dot" style={{ background: 'var(--color-income)' }} />
            Total Income
          </p>
          <p className="amount">{formatINR(yearlySummary.income)}</p>
          <p className="sub">across {yearlySummary.monthsTracked} months</p>
        </div>

        <div className="summary-card">
          <p className="label">
            <span className="metric-dot" style={{ background: 'var(--color-expense)' }} />
            Total Expenses
          </p>
          <p className="amount">{formatINR(yearlySummary.expenses)}</p>
          <p className="sub">across {yearlySummary.monthsTracked} months</p>
        </div>

        <div className="summary-card">
          <p className="label">
            <span className="metric-dot" style={{ background: 'var(--color-invest)' }} />
            Total Invested
          </p>
          <p className="amount">{formatINR(yearlySummary.invested)}</p>
          <p className="sub">this year</p>
        </div>

        <div className="summary-card">
          <p className="label">
            <span className="metric-dot" style={{
              background: yearlySummary.netLeft >= 0
                ? 'var(--color-income)'
                : 'var(--color-expense)'
            }} />
            {yearlySummary.netLeft >= 0 ? 'Net Saved' : 'Net Overspent'}
          </p>
          <p className="amount" style={{
            color: yearlySummary.netLeft >= 0
              ? 'var(--color-income)'
              : 'var(--color-expense)'
          }}>
            {yearlySummary.netLeft >= 0
              ? formatINR(yearlySummary.netLeft)
              : `−${formatINR(Math.abs(yearlySummary.netLeft))}`
            }
          </p>
          <p className="sub">
            {yearlySummary.netLeft >= 0 ? 'ahead this year' : 'behind this year'}
          </p>
        </div>

      </div>

      {/* ── Today's transactions ───────────────────────── */}
      <div className="card">
        <p style={{ fontWeight: '600', marginBottom: 'var(--space-4)' }}>
          Today
        </p>

        {todayTxns.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">Nothing logged today</p>
            <p>Go to Expenses or Income to add an entry</p>
          </div>
        ) : (
          <div className="txn-list">
            {todayTxns.map(txn => (
              <TxnRow key={txn.id} txn={txn} />
            ))}
          </div>
        )}
      </div>

    </div>
  )
}

function TxnRow({ txn }: { txn: Transaction }) {
  const sign = txn.kind === 'income' ? '+' : '−'
  return (
    <div className="txn-row">
      <div>
        <p className="txn-category">{capitalize(txn.category)}</p>
        {txn.note && <p className="txn-note">{txn.note}</p>}
      </div>
      <div style={{ textAlign: 'right' }}>
        <p className={`txn-amount ${txn.kind}`}>{sign}{formatINR(txn.amount)}</p>
        <p className="txn-date">{txn.date}</p>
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

function savingsColor(rate: number): string {
  if (rate >= 20) return 'var(--color-income)'
  if (rate >= 10) return 'var(--color-warning)'
  return 'var(--color-expense)'
}

function savingsMessage(rate: number): string {
  if (rate >= 30) return 'Excellent — keep it up'
  if (rate >= 20) return 'Good — on track'
  if (rate >= 10) return 'Getting there — aim higher'
  return 'Needs attention'
}
// src/screens/History.tsx

import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import { currentMonth, filterByMonth } from '../services/dateFilter'
import type { AnyCategory, Transaction, TransactionKind } from '../types'

const expenseCategories = [
  'rent', 'food', 'snacks', 'transport', 'fuel', 'health', 'entertainment', 'grooming', 'gifting', 'misc'
]

const incomeCategories = [
  'salary', 'gift', 'returns', 'interest', 'other'
]

const investmentCategories = [
  'mutual_funds', 'stocks', 'crypto', 'fd', 'rd', 'other'
]

const allCategories = [
  ...expenseCategories,
  ...incomeCategories,
  ...investmentCategories,
]

export default function History() {
  const { state, deleteTransaction } = useApp()

  const [selectedMonth, setSelectedMonth] = useState(currentMonth())
  const [kindFilter, setKindFilter] = useState<TransactionKind | 'all'>('all')
  const [categoryFilter, setCategoryFilter] = useState<AnyCategory | 'all'>('all')
  const [query, setQuery] = useState('')

  const monthTxns = useMemo(
    () => filterByMonth(state.transactions, selectedMonth),
    [state.transactions, selectedMonth]
  )

  const categoryOptions = useMemo(() => {
    if (kindFilter === 'expense') return expenseCategories
    if (kindFilter === 'income') return incomeCategories
    if (kindFilter === 'investment') return investmentCategories
    return [...new Set(allCategories)]
  }, [kindFilter])

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase()

    return monthTxns
      .filter(txn => kindFilter === 'all' || txn.kind === kindFilter)
      .filter(txn => categoryFilter === 'all' || txn.category === categoryFilter)
      .filter(txn => {
        if (!search) return true
        return (
          txn.note.toLowerCase().includes(search) ||
          txn.category.toLowerCase().includes(search) ||
          txn.kind.toLowerCase().includes(search) ||
          txn.date.includes(search)
        )
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at))
  }, [monthTxns, kindFilter, categoryFilter, query])

  const totals = useMemo(() => {
    return filtered.reduce(
      (acc, txn) => {
        acc[txn.kind] += txn.amount
        return acc
      },
      { income: 0, expense: 0, investment: 0 } as Record<TransactionKind, number>
    )
  }, [filtered])

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this transaction?')) return
    await deleteTransaction(id)
  }

  function handleKindChange(value: TransactionKind | 'all') {
    setKindFilter(value)
    setCategoryFilter('all')
  }

  return (
    <div>
      <h1 className="page-title">History</h1>

      <div className="summary-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <SummaryCard label="Income" amount={totals.income} kind="income" />
        <SummaryCard label="Expenses" amount={totals.expense} kind="expense" />
        <SummaryCard label="Investments" amount={totals.investment} kind="investment" />
      </div>

      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 'var(--space-3)' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Month</label>
            <input
              className="form-input"
              type="month"
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Type</label>
            <select
              className="form-input"
              value={kindFilter}
              onChange={e => handleKindChange(e.target.value as TransactionKind | 'all')}
            >
              <option value="all">All</option>
              <option value="expense">Expenses</option>
              <option value="income">Income</option>
              <option value="investment">Investments</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Category</label>
            <select
              className="form-input"
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value as AnyCategory | 'all')}
            >
              <option value="all">All</option>
              {categoryOptions.map(category => (
                <option key={category} value={category}>
                  {capitalize(category)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Search</label>
            <input
              className="form-input"
              type="search"
              placeholder="Note, category, date"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="card">
        <p style={{ fontWeight: '600', marginBottom: 'var(--space-4)' }}>
          Transactions
        </p>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">No matching transactions</p>
            <p>Adjust the filters or add a new entry from Expenses</p>
          </div>
        ) : (
          <div className="txn-list">
            {filtered.map(txn => (
              <TxnRow key={txn.id} txn={txn} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function SummaryCard({ label, amount, kind }: { label: string; amount: number; kind: TransactionKind }) {
  return (
    <div className="summary-card">
      <p className="label">
        <span className="metric-dot" style={{ background: kindColor(kind) }} />
        {label}
      </p>
      <p className="amount">{formatINR(amount)}</p>
      <p className="sub">filtered total</p>
    </div>
  )
}

function TxnRow({ txn, onDelete }: { txn: Transaction; onDelete: (id: string) => void }) {
  const sign = txn.kind === 'income' ? '+' : txn.kind === 'expense' ? '−' : ''

  return (
    <div className="txn-row">
      <div>
        <p className="txn-category">{capitalize(txn.category)}</p>
        {txn.note && <p className="txn-note">{txn.note}</p>}
        <p className="txn-date">{capitalize(txn.kind)} • {txn.date}</p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        <p className={`txn-amount ${txn.kind}`}>
          {sign}{formatINR(txn.amount)}
        </p>
        <button
          className="btn btn-danger"
          onClick={() => onDelete(txn.id)}
          style={{ padding: 'var(--space-1) var(--space-3)', fontSize: '12px' }}
        >
          Delete
        </button>
      </div>
    </div>
  )
}

function kindColor(kind: TransactionKind): string {
  if (kind === 'income') return 'var(--color-income)'
  if (kind === 'investment') return 'var(--color-invest)'
  return 'var(--color-expense)'
}

function formatINR(amount: number): string {
  return '₹' + Math.abs(amount).toLocaleString('en-IN')
}

function capitalize(str: string): string {
  return str.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())
}

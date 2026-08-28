// src/screens/Expenses.tsx

import { useState } from 'react'
import { useApp } from '../context/AppContext'
import type { TransactionKind, ExpenseCategory, IncomeCategory, InvestmentCategory, AnyCategory } from '../types'

// ── Category options ──────────────────────────────────────────

const expenseCategories: ExpenseCategory[] = [
  'rent', 'food', 'snacks', 'transport', 'fuel', 'health', 'entertainment', 'grooming', 'gifting', 'misc'
]

const incomeCategories: IncomeCategory[] = [
  'salary', 'gift', 'returns', 'interest', 'other'
]

const investmentCategories: InvestmentCategory[] = [
  'mutual_funds', 'stocks', 'crypto', 'fd', 'rd', 'other'
]

function categoriesFor(kind: TransactionKind): AnyCategory[] {
  if (kind === 'income')     return incomeCategories
  if (kind === 'investment') return investmentCategories
  return expenseCategories
}

// ── Main component ────────────────────────────────────────────

export default function Expenses() {
  const { addTransaction } = useApp()

  // Form state
  const [kind, setKind]             = useState<TransactionKind>('expense')
  const [category, setCategory]     = useState<AnyCategory>(expenseCategories[0])
  const [amount, setAmount]         = useState<string>('')
  const [note, setNote]             = useState<string>('')
  const [date, setDate]             = useState<string>(today())
  const [submitting, setSubmitting] = useState(false)

  // ── Handlers ────────────────────────────────────────────────

  function handleKindChange(newKind: TransactionKind) {
    setKind(newKind)
    setCategory(categoriesFor(newKind)[0])
  }

  async function handleSubmit() {
    const parsed = parseFloat(amount)
    if (!parsed || parsed <= 0) {
      alert('Please enter a valid amount')
      return
    }
    setSubmitting(true)
    await addTransaction({
      kind,
      category,
      amount: parsed,
      note: note.trim(),
      date,
    })
    setAmount('')
    setNote('')
    setDate(today())
    setSubmitting(false)
  }

  // ── Render ───────────────────────────────────────────────────

  return (
    <div>
      <h1 className="page-title">Expenses</h1>

      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <p style={{ fontWeight: '600', marginBottom: 'var(--space-4)' }}>
          Add Transaction
        </p>

        <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
          {(['expense', 'income', 'investment'] as TransactionKind[]).map(k => (
            <button
              key={k}
              onClick={() => handleKindChange(k)}
              className="btn"
              style={{
                background: kind === k ? kindColor(k) : 'var(--bg-input)',
                color: kind === k ? '#fff' : 'var(--text-secondary)',
                flex: 1,
                justifyContent: 'center',
              }}
            >
              {capitalize(k)}
            </button>
          ))}
        </div>

        <div className="form-group">
          <label className="form-label">Category</label>
          <select
            className="form-input"
            value={category}
            onChange={e => setCategory(e.target.value as AnyCategory)}
          >
            {categoriesFor(kind).map(cat => (
              <option key={cat} value={cat}>
                {capitalize(cat)}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Amount (₹)</label>
          <input
            className="form-input"
            type="number"
            placeholder="0"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            min="0"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Note (optional)</label>
          <input
            className="form-input"
            type="text"
            placeholder=""
            value={note}
            onChange={e => setNote(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Date</label>
          <input
            className="form-input"
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
          />
        </div>

        <button
          className="btn btn-primary"
          onClick={handleSubmit}
          disabled={submitting}
          style={{ width: '100%', justifyContent: 'center' }}
        >
          {submitting ? 'Adding...' : `Add ${capitalize(kind)}`}
        </button>
      </div>

    </div>
  )
}

// ── Helper functions ──────────────────────────────────────────

function today(): string {
  return new Date().toISOString().split('T')[0]
}

function kindColor(kind: TransactionKind): string {
  if (kind === 'income')     return 'var(--color-income)'
  if (kind === 'investment') return 'var(--color-invest)'
  return 'var(--color-expense)'
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

import type { Transaction, MonthSummary } from '../types'


function sum(transactions: Transaction[], filter: (t: Transaction) => boolean): number {
  return transactions
    .filter(filter)
    .reduce((total, t) => total + t.amount, 0)
}

export function calcMonthSummary(transactions: Transaction[]): MonthSummary {
  // Step 1: add up each kind separately
  const income   = sum(transactions, t => t.kind === 'income')
  const expenses = sum(transactions, t => t.kind === 'expense')
  const invested = sum(transactions, t => t.kind === 'investment')


  const discretionaryLeft = income - expenses - invested

  const savingsRate = income > 0
    ? ((income - expenses) / income) * 100
    : 0

  const investmentPct = income > 0
    ? (invested / income) * 100
    : 0

  return {
    income,
    expenses,
    invested,
    discretionaryLeft,
    savingsRate,        
    investmentPct,      
  }
}

// ── Yearly summary ────────────────────────────────────────────
export interface YearlySummary {
  income: number
  expenses: number
  invested: number
  netLeft: number       
  monthsTracked: number 
}

export function calcYearlySummary(transactions: Transaction[], year: number): YearlySummary {
  // Filter to this year only
  const yearTxns = transactions.filter(t => t.date.startsWith(String(year)))

  const income   = yearTxns.filter(t => t.kind === 'income').reduce((s, t) => s + t.amount, 0)
  const expenses = yearTxns.filter(t => t.kind === 'expense').reduce((s, t) => s + t.amount, 0)
  const invested = yearTxns.filter(t => t.kind === 'investment').reduce((s, t) => s + t.amount, 0)

  // How many distinct months have data — e.g. "tracked 3 of 12 months"
  const months = new Set(yearTxns.map(t => t.date.slice(0, 7)))  // "2026-06"

  return {
    income,
    expenses,
    invested,
    netLeft: income - expenses - invested,
    monthsTracked: months.size,
  }
}
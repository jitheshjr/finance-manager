// src/services/dateFilter.ts
// Pure functions — no imports, no side effects, easy to test.
// "Pure" means: same input always gives same output. Nothing external changes.

import type { Transaction } from '../types'

// Takes a full list of transactions and returns only the ones in a given month.
// month format: "2026-06"
export function filterByMonth(
  transactions: Transaction[],
  month: string   // e.g. "2026-06"
): Transaction[] {
  // transaction.date is "2026-06-22"
  // .startsWith("2026-06") checks if the date belongs to June 2026
  return transactions.filter(t => t.date.startsWith(month))
}

// Returns transactions for a specific year — used in Insights yearly view
export function filterByYear(
  transactions: Transaction[],
  year: number
): Transaction[] {
  return transactions.filter(t => t.date.startsWith(String(year)))
}

// Returns transactions for today specifically — used on Dashboard
export function filterByToday(transactions: Transaction[]): Transaction[] {
  const today = new Date().toISOString().split('T')[0]  // "2026-06-22"
  return transactions.filter(t => t.date === today)
}

// Helper: get the current month string "YYYY-MM"
// Used so screens don't have to build this string themselves
export function currentMonth(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')  // getMonth() is 0-indexed!
  return `${y}-${m}`  // "2026-06"
}

// Returns an array of the last N month strings, most recent first
// Used by insightsEngine to build the chart data
export function lastNMonths(n: number): string[] {
  const months: string[] = []
  const now = new Date()

  for (let i = 0; i < n; i++) {
    // We go back i months from now
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    months.push(`${y}-${m}`)
  }

  return months  // ["2026-06", "2026-05", "2026-04", ...]
}
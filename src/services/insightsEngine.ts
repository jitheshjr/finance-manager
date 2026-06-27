// src/services/insightsEngine.ts
// Builds the data arrays that Recharts uses to draw the 3 charts.

import type { Transaction, MonthDataPoint } from '../types'
import { filterByMonth, lastNMonths } from './dateFilter'
import { calcMonthSummary } from './monthCalc'

// Builds an array of monthly data for the last N months.
// The bar chart and line chart both use this.
export function buildMonthlyData(
  transactions: Transaction[],
  months: number = 6          // default: last 6 months
): MonthDataPoint[] {
  const monthKeys = lastNMonths(months)  // ["2026-06","2026-05","2026-04",...]

  // For each month, filter transactions and calculate the summary
  return monthKeys
    .map(month => {
      const monthTxns = filterByMonth(transactions, month)
      const summary = calcMonthSummary(monthTxns)

      return {
        month,                             // "2026-06" → chart will show "Jun"
        income: summary.income,
        expenses: summary.expenses,
        savings: summary.discretionaryLeft,
        savingsRate: Math.round(summary.savingsRate),
        invested: summary.invested,
        investmentPct: Math.round(summary.investmentPct),
      }
    })
    .reverse()  // reverse so chart shows oldest → newest left to right
}

// Builds category breakdown for the pie chart
// Returns how much was spent in each category this month
export function buildCategoryBreakdown(
  transactions: Transaction[]   // already filtered to this month
): { category: string; amount: number }[] {
  // Group expenses by category
  const map: Record<string, number> = {}

  transactions
    .filter(t => t.kind === 'expense')
    .forEach(t => {
      // If this category isn't in the map yet, start at 0
      map[t.category] = (map[t.category] ?? 0) + t.amount
    })

  // Convert the map object into an array Recharts can use
  return Object.entries(map)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)  // biggest categories first
}

// Calculates the 3-month average savings rate
// Used to determine if you're "improving" or "declining"
export function calcTrend(monthlyData: MonthDataPoint[]): 'improving' | 'declining' | 'stable' {
  if (monthlyData.length < 2) return 'stable'

  const latest = monthlyData[monthlyData.length - 1].savingsRate
  const prev3 = monthlyData.slice(-4, -1)  // up to 3 months before latest
  const avg = prev3.reduce((s, m) => s + m.savingsRate, 0) / (prev3.length || 1)

  if (latest > avg + 2) return 'improving'
  if (latest < avg - 2) return 'declining'
  return 'stable'
}
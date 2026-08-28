// src/services/budgetChecker.ts
// Compares what you've spent vs what you budgeted, per category.

import type { Transaction, BudgetLimit, BudgetStatus, ExpenseCategory } from '../types'

const VALID_EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'rent', 'food', 'snacks', 'transport', 'fuel', 'health', 'entertainment', 'grooming', 'gifting', 'misc'
]

export function checkBudgets(
  transactions: Transaction[],   // already filtered to this month
  budgetLimits: BudgetLimit[]    // the caps you set
): BudgetStatus[] {
  // For each budget limit the user set, compute how much they've spent
  return budgetLimits.filter(
    budget => VALID_EXPENSE_CATEGORIES.includes(budget.category)
  ).map(budget => {
    // Add up all expenses in this specific category this month
    const spent = transactions
      .filter(t => t.kind === 'expense' && t.category === budget.category)
      .reduce((sum, t) => sum + t.amount, 0)

    const usedPct = budget.limit_amount > 0
      ? (spent / budget.limit_amount) * 100
      : 0

    const left = budget.limit_amount - spent

    // Decide the traffic light status
    // < 70% = green, 70-90% = amber, ≥ 90% = red
    const status: BudgetStatus['status'] =
      usedPct >= 90 ? 'danger' :
      usedPct >= 70 ? 'warning' :
      'safe'

    return {
      category: budget.category as ExpenseCategory,
      spent,
      limit: budget.limit_amount,
      usedPct: Math.round(usedPct),  // round to whole number for display
      left,
      status,
    }
  })
}

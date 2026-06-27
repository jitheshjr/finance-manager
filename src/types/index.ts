
export type TransactionKind = 'income' | 'expense' | 'investment'

export type ExpenseCategory =
  | 'rent'
  | 'electricity'
  | 'food'
  | 'transport'
  | 'internet'
  | 'phone'
  | 'health'
  | 'entertainment'
  | 'clothing'
  | 'misc'

export type IncomeCategory = 'salary' | 'freelance' | 'gift' | 'other'

export type InvestmentCategory = 'sip' | 'stocks' | 'crypto' | 'fd' | 'rd' | 'other'

export type AnyCategory = ExpenseCategory | IncomeCategory | InvestmentCategory


export interface Transaction {
  id: string               // uuid from Supabase, e.g. "a1b2c3d4-..."
  user_id: string          // which user owns this — Supabase fills this
  kind: TransactionKind    // 'income' | 'expense' | 'investment'
  category: AnyCategory    // which sub-category
  amount: number           // always positive — e.g. 15000 not -15000
  note: string             // optional description, e.g. "Zomato order"
  date: string             // ISO date string: "2026-06-22"
  created_at: string       // timestamp, filled by Supabase automatically
}


export type NewTransaction = Omit<Transaction, 'id' | 'created_at' | 'user_id'>


export interface BudgetLimit {
  id: string
  user_id: string
  category: ExpenseCategory   // budgets only make sense for expenses
  limit_amount: number        // e.g. 5000
  month: string               // e.g. "2026-06"
  created_at: string
}

export type NewBudgetLimit = Omit<BudgetLimit, 'id' | 'created_at' | 'user_id'>


export interface MonthSummary {
  income: number           // total income this month
  expenses: number         // total expenses this month
  invested: number         // total invested this month
  discretionaryLeft: number  // income - expenses (money still available)
  savingsRate: number        // ((income - expenses) / income) * 100
  investmentPct: number      // (invested / income) * 100
}

export interface BudgetStatus {
  category: ExpenseCategory
  spent: number
  limit: number
  usedPct: number          // (spent / limit) * 100
  left: number             // limit - spent
  status: 'safe' | 'warning' | 'danger'
}

export interface MonthDataPoint {
  month: string            // "2026-06" — used as chart x-axis label
  income: number
  expenses: number
  savings: number
  savingsRate: number
  invested: number
  investmentPct: number
}
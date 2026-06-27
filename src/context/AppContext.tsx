// src/context/AppContext.tsx

import React, { createContext, useContext, useReducer, useEffect } from 'react'
import type { Transaction, BudgetLimit } from '../types'
import { supabase } from '../lib/supabase'

// ── State shape ───────────────────────────────────────────────
interface AppState {
  transactions: Transaction[]
  budgetLimits: BudgetLimit[]
  loading: boolean
  user: { id: string; email: string } | null
}

const initialState: AppState = {
  transactions: [],
  budgetLimits: [],
  loading: true,
  user: null,
}

// ── Actions ───────────────────────────────────────────────────
type Action =
  | { type: 'LOAD_DATA'; payload: { transactions: Transaction[]; budgetLimits: BudgetLimit[] } }
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'DELETE_TRANSACTION'; payload: string }
  | { type: 'SET_BUDGET'; payload: BudgetLimit }
  | { type: 'DELETE_BUDGET'; payload: string }
  | { type: 'SET_USER'; payload: { id: string; email: string } | null }

// ── Reducer ───────────────────────────────────────────────────
function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {

    case 'LOAD_DATA':
      return {
        ...state,
        transactions: action.payload.transactions,
        budgetLimits: action.payload.budgetLimits,
        loading: false,
      }

    case 'ADD_TRANSACTION':
      return {
        ...state,
        transactions: [action.payload, ...state.transactions],
      }

    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter(t => t.id !== action.payload),
      }

    case 'SET_BUDGET': {
      const exists = state.budgetLimits.findIndex(
        b => b.category === action.payload.category && b.month === action.payload.month
      )
      if (exists >= 0) {
        const updated = [...state.budgetLimits]
        updated[exists] = action.payload
        return { ...state, budgetLimits: updated }
      }
      return { ...state, budgetLimits: [action.payload, ...state.budgetLimits] }
    }

    case 'DELETE_BUDGET':
      return {
        ...state,
        budgetLimits: state.budgetLimits.filter(b => b.id !== action.payload),
      }

    case 'SET_USER':
      return { ...state, user: action.payload }

    default:
      return state
  }
}

// ── Context ───────────────────────────────────────────────────
const AppContext = createContext<{
  state: AppState
  dispatch: React.Dispatch<Action>
  addTransaction: (txn: Omit<Transaction, 'id' | 'created_at' | 'user_id'>) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>
  setBudget: (budget: Omit<BudgetLimit, 'id' | 'created_at' | 'user_id'>) => Promise<void>
  signOut: () => Promise<void>
} | null>(null)

// ── Provider ──────────────────────────────────────────────────
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  // ── loadData — defined INSIDE Provider so it can use dispatch ──
  // This is the function missing from your file.
  // It fetches all data for the logged-in user from Supabase.
  async function loadData() {
    const { data: transactions, error: txnError } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false })

    const { data: budgetLimits, error: budgetError } = await supabase
      .from('budget_limits')
      .select('*')

    if (txnError || budgetError) {
      console.error('Error loading data:', txnError || budgetError)
      return
    }

    dispatch({
      type: 'LOAD_DATA',
      payload: {
        transactions: transactions ?? [],
        budgetLimits: budgetLimits ?? [],
      },
    })
  }

  // ── Auth + data loading ────────────────────────────────────
  useEffect(() => {
    // Check for existing session on app start
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        dispatch({
          type: 'SET_USER',
          payload: { id: session.user.id, email: session.user.email! }
        })
        loadData()
      } else {
        dispatch({ type: 'SET_USER', payload: null })
        dispatch({
          type: 'LOAD_DATA',
          payload: { transactions: [], budgetLimits: [] }
        })
      }
    })

    // Listen for login / logout / token refresh
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user) {
          dispatch({
            type: 'SET_USER',
            payload: { id: session.user.id, email: session.user.email! }
          })
          loadData()
        } else {
          dispatch({ type: 'SET_USER', payload: null })
          dispatch({
            type: 'LOAD_DATA',
            payload: { transactions: [], budgetLimits: [] }
          })
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])   // ← ONE closing here. No stray loadData() after this.

  // ── Helper functions ───────────────────────────────────────

  async function addTransaction(
    txn: Omit<Transaction, 'id' | 'created_at' | 'user_id'>
  ) {
    // Get current user and include user_id in the insert
    // Without user_id, RLS rejects the insert
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('transactions')
      .insert({ ...txn, user_id: user.id })
      .select()
      .single()

    if (error) { console.error(error); return }
    dispatch({ type: 'ADD_TRANSACTION', payload: data })
  }

  async function deleteTransaction(id: string) {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)

    if (error) { console.error(error); return }
    dispatch({ type: 'DELETE_TRANSACTION', payload: id })
  }

  async function setBudget(
    budget: Omit<BudgetLimit, 'id' | 'created_at' | 'user_id'>
  ) {
    // Same fix — include user_id so RLS allows the upsert
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('budget_limits')
      .upsert({ ...budget, user_id: user.id })
      .select()
      .single()

    if (error) { console.error(error); return }
    dispatch({ type: 'SET_BUDGET', payload: data })
  }

  async function signOut() {
    await supabase.auth.signOut()
    // onAuthStateChange fires and clears state automatically
  }

  return (
    <AppContext.Provider value={{
      state,
      dispatch,
      addTransaction,
      deleteTransaction,
      setBudget,
      signOut,
    }}>
      {children}
    </AppContext.Provider>
  )
}  // ← AppProvider closes here

// ── Custom hook ───────────────────────────────────────────────
export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used inside AppProvider')
  }
  return context
}
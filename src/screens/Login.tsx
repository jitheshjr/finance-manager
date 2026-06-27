// src/screens/Login.tsx

import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Login() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState<string | null>(null)
  const [message, setMessage]   = useState<string | null>(null)

  async function handleSubmit() {
    // Basic validation
    if (!email || !password) {
      setError('Please enter email and password')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    setError(null)
    setMessage(null)

    if (isSignUp) {
      // Create new account
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) {
        setError(error.message)
      } else {
        setMessage('Account created! You are now logged in.')
      }
    } else {
      // Sign into existing account
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setError('Invalid email or password')
      }
      // On success, onAuthStateChange in AppContext fires automatically
      // and loads the user's data — no need to do anything here
    }

    setLoading(false)
  }

  // Allow pressing Enter to submit
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleSubmit()
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg-base)',
    }}>
      <div style={{ width: '100%', maxWidth: '400px', padding: 'var(--space-4)' }}>

        {/* App name */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: 'var(--text-primary)' }}>
            Finance
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>
            Track your money. Build better habits.
          </p>
        </div>

        {/* Card */}
        <div className="card">
          <p style={{ fontWeight: '600', fontSize: '17px', marginBottom: 'var(--space-5)' }}>
            {isSignUp ? 'Create account' : 'Sign in'}
          </p>

          {/* Error message */}
          {error && (
            <div style={{
              background: '#3B1515',
              border: '1px solid var(--color-expense)',
              borderRadius: 'var(--radius-sm)',
              padding: 'var(--space-3)',
              marginBottom: 'var(--space-4)',
              fontSize: '13px',
              color: 'var(--color-expense)',
            }}>
              {error}
            </div>
          )}

          {/* Success message */}
          {message && (
            <div style={{
              background: '#0D2B1F',
              border: '1px solid var(--color-income)',
              borderRadius: 'var(--radius-sm)',
              padding: 'var(--space-3)',
              marginBottom: 'var(--space-4)',
              fontSize: '13px',
              color: 'var(--color-income)',
            }}>
              {message}
            </div>
          )}

          {/* Email */}
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="email"
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              placeholder="minimum 6 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
            />
          </div>

          {/* Submit */}
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', marginBottom: 'var(--space-4)' }}
          >
            {loading
              ? (isSignUp ? 'Creating account...' : 'Signing in...')
              : (isSignUp ? 'Create account' : 'Sign in')
            }
          </button>

          {/* Toggle between sign in and sign up */}
          <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}
            {' '}
            <button
              onClick={() => { setIsSignUp(!isSignUp); setError(null); setMessage(null) }}
              style={{ color: 'var(--color-income)', fontWeight: '500', cursor: 'pointer' }}
            >
              {isSignUp ? 'Sign in' : 'Sign up'}
            </button>
          </p>

        </div>
      </div>
    </div>
  )
}
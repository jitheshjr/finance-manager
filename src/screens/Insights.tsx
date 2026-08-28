// src/screens/Insights.tsx

import { useMemo, useState } from 'react'
import {
  BarChart, Bar,
  LineChart, Line,
  PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts'
import { useApp } from '../context/AppContext'
import { buildMonthlyData, buildCategoryBreakdown, calcTrend } from '../services/insightsEngine'
import { filterByMonth, currentMonth } from '../services/dateFilter'

// Colors for the pie chart slices — one per expense category
const PIE_COLORS = [
  '#1D9E75', '#D85A30', '#7F77DD', '#EF9F27',
  '#38BDF8', '#FB7185', '#A3E635', '#F472B6'
]

export default function Insights() {
  const { state } = useApp()
  const { transactions } = state

  const [breakdownMonth, setBreakdownMonth] = useState(currentMonth())

  // ── Build data for all three charts ─────────────────────────

  // Last 6 months of income/expenses/savings — used by bar + line chart
  const monthlyData = useMemo(
    () => buildMonthlyData(transactions, 6),
    [transactions]
  )

  // This month's expense breakdown by category — used by pie chart
  const thisMonthTxns = useMemo(
    () => filterByMonth(transactions, breakdownMonth),
    [transactions, breakdownMonth]
  )

  const categoryData = useMemo(
    () => buildCategoryBreakdown(thisMonthTxns),
    [thisMonthTxns]
  )

  // Trend direction — "improving", "declining", or "stable"
  const trend = useMemo(
    () => calcTrend(monthlyData),
    [monthlyData]
  )

  // Format "2026-06" → "Jun" for chart x-axis labels
  // Recharts calls this for each data point automatically
  function formatMonthLabel(month: string): string {
    const [year, m] = month.split('-')
    const date = new Date(parseInt(year), parseInt(m) - 1, 1)
    return date.toLocaleString('en-IN', { month: 'short' })
  }

  // Format ₹ amounts on the Y axis — shorten large numbers
  // 50000 → ₹50k
  function formatYAxis(value: number): string {
    if (value >= 1000) return `₹${value / 1000}k`
    return `₹${value}`
  }

  // Custom tooltip shown when hovering over bar/line chart points
  function CustomTooltip({ active, payload, label }: any) {
    if (!active || !payload || payload.length === 0) return null
    return (
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)',
        padding: 'var(--space-3)',
        fontSize: '13px',
      }}>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-2)' }}>
          {label}
        </p>
        {payload.map((entry: any) => (
          <p key={entry.name} style={{ color: entry.color, marginBottom: 'var(--space-1)' }}>
            {capitalize(entry.name)}: ₹{entry.value.toLocaleString('en-IN')}
          </p>
        ))}
      </div>
    )
  }

  // Tooltip for pie chart — shows category + amount
  function PieTooltip({ active, payload }: any) {
    if (!active || !payload || payload.length === 0) return null
    const { category, amount } = payload[0].payload
    return (
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)',
        padding: 'var(--space-3)',
        fontSize: '13px',
      }}>
        <p style={{ color: 'var(--text-primary)' }}>{capitalize(category)}</p>
        <p style={{ color: 'var(--text-secondary)' }}>₹{amount.toLocaleString('en-IN')}</p>
      </div>
    )
  }

  return (
    <div>
      <h1 className="page-title">Insights</h1>

      {/* ── Trend banner ───────────────────────────────── */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: 'var(--space-1)' }}>
              Savings trend
            </p>
            <p style={{ fontSize: '22px', fontWeight: '700', color: trendColor(trend) }}>
              {trendLabel(trend)}
            </p>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', textAlign: 'right' }}>
            Based on last 6 months
          </p>
        </div>
      </div>

      {/* ── Chart 1: Income vs Expenses bar chart ──────── */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <p style={{ fontWeight: '600', marginBottom: 'var(--space-5)' }}>
          Income vs Expenses — last 6 months
        </p>

        {monthlyData.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">Not enough data yet</p>
            <p>Add transactions over a few months to see trends</p>
          </div>
        ) : (
          // ResponsiveContainer makes the chart fill its parent width
          // height is fixed at 260px
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={monthlyData}
              // tickFormatter runs on every x-axis label
              margin={{ top: 4, right: 8, left: 0, bottom: 4 }}
            >
              <XAxis
                dataKey="month"
                tickFormatter={formatMonthLabel}
                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={formatYAxis}
                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={50}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                formatter={(value) => (
                  <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                    {capitalize(value)}
                  </span>
                )}
              />
              <Bar dataKey="income"   fill="var(--color-income)"  radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" fill="var(--color-expense)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ── Chart 2: Expense breakdown pie chart ───────── */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'var(--space-5)'
        }}>
          <p style={{ fontWeight: '600' }}>
            Expense Breakdown
          </p>
          <input
            className="form-input"
            type="month"
            value={breakdownMonth}
            onChange={e => setBreakdownMonth(e.target.value)}
            style={{ width: 'auto' }}
          />
        </div>

        {categoryData.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">No expenses this month</p>
            <p>Add expenses to see the breakdown</p>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-6)' }}>

            {/* The pie chart */}
            <ResponsiveContainer width="50%" height={220}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}   // innerRadius > 0 makes it a donut chart
                  outerRadius={90}
                  paddingAngle={3}   // small gap between slices
                >
                  {categoryData.map((_, index) => (
                    <Cell
                      key={index}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Manual legend — category name + amount + color dot */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {categoryData.map(({ category, amount }, index) => (
                <div
                  key={category}
                  style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}
                >
                  {/* Color dot */}
                  <div style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: PIE_COLORS[index % PIE_COLORS.length],
                    flexShrink: 0,
                  }} />
                  <span style={{ fontSize: '13px', color: 'var(--text-primary)', flex: 1 }}>
                    {capitalize(category)}
                  </span>
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {formatINR(amount)}
                  </span>
                </div>
              ))}
            </div>

          </div>
        )}
      </div>

      {/* ── Chart 3: Savings rate line chart ───────────── */}
      <div className="card">
        <p style={{ fontWeight: '600', marginBottom: 'var(--space-5)' }}>
          Savings Rate Trend — last 6 months
        </p>

        {monthlyData.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">Not enough data yet</p>
            <p>Add transactions over a few months to see your trend</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart
              data={monthlyData}
              margin={{ top: 4, right: 8, left: 0, bottom: 4 }}
            >
              <XAxis
                dataKey="month"
                tickFormatter={formatMonthLabel}
                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                // Savings rate is a percentage — show % symbol
                tickFormatter={(v) => `${v}%`}
                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={40}
                domain={[0, 100]}  // percentage always 0–100
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload || payload.length === 0) return null
                  return (
                    <div style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      padding: 'var(--space-3)',
                      fontSize: '13px',
                    }}>
                      <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-1)' }}>
                        {typeof label === 'string' ? formatMonthLabel(label) : ''}
                      </p>
                      <p style={{ color: 'var(--color-income)' }}>
                        Savings rate: {payload[0].value}%
                      </p>
                    </div>
                  )
                }}
              />
              {/* Reference line at 20% — the target */}
              <Line
                type="monotone"
                dataKey="savingsRate"
                stroke="var(--color-income)"
                strokeWidth={2}
                dot={{ fill: 'var(--color-income)', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}

        {/* Target reminder below the chart */}
        <p style={{
          fontSize: '12px',
          color: 'var(--text-muted)',
          marginTop: 'var(--space-3)',
          textAlign: 'center'
        }}>
          Target savings rate: 20% or more
        </p>
      </div>

    </div>
  )
}

function formatINR(amount: number): string {
  return '₹' + amount.toLocaleString('en-IN')
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

function trendColor(trend: 'improving' | 'declining' | 'stable'): string {
  if (trend === 'improving') return 'var(--color-income)'
  if (trend === 'declining') return 'var(--color-expense)'
  return 'var(--color-warning)'
}

function trendLabel(trend: 'improving' | 'declining' | 'stable'): string {
  if (trend === 'improving') return '↑ Improving'
  if (trend === 'declining') return '↓ Declining'
  return '→ Stable'
}

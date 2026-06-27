// src/components/BottomNav.tsx
// Shown only on mobile — replaces the sidebar for navigation

import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/',            label: 'Home',    icon: '⌂' },
  { to: '/expenses',    label: 'Expenses', icon: '↕' },
  { to: '/income',      label: 'Income',   icon: '↑' },
  { to: '/investments', label: 'Invest',   icon: '◎' },
  { to: '/budget',      label: 'Budget',   icon: '▤' },
  { to: '/insights',    label: 'Insights', icon: '◈' },
]

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      {navItems.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) =>
            isActive ? 'bottom-nav-item active' : 'bottom-nav-item'
          }
        >
          {({ isActive }) => (
            <>
              <span style={{ fontSize: '18px', lineHeight: 1 }}>{item.icon}</span>
              <span>{item.label}</span>
              {isActive && <div className="bottom-nav-dot" />}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
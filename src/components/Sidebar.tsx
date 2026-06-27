// src/components/Sidebar.tsx

import { NavLink } from 'react-router-dom'

// NavLink is like a regular <a> tag but it knows about React Router.
// It automatically adds the "active" class when its URL matches
// the current page — that's how the active nav item gets highlighted.

// We define our nav items as data, not hardcoded JSX.
// This makes it easy to add or reorder items later.
const navItems = [
  { to: '/',            label: 'Dashboard'   },
  { to: '/expenses',    label: 'Expenses'    },
  { to: '/income',      label: 'Income'      },
  { to: '/investments', label: 'Investments' },
  { to: '/budget',      label: 'Budget'      },
  { to: '/insights',    label: 'Insights'    },
]

interface SidebarProps {
  signOut: () => Promise<void>
  userEmail: string
}

export default function Sidebar({ signOut, userEmail }: SidebarProps) {
  return (
    <nav className="sidebar">

      <div className="sidebar-brand">Finance</div>

      {navItems.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
          end={item.to === '/'}
        >
          {item.label}
        </NavLink>
      ))}

      {/* Push user info to bottom of sidebar */}
      <div style={{ marginTop: 'auto' }}>
        <p style={{
          fontSize: '12px',
          color: 'var(--text-muted)',
          padding: 'var(--space-2)',
          marginBottom: 'var(--space-2)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {userEmail}
        </p>
        <button
          className="btn btn-ghost"
          onClick={signOut}
          style={{ width: '100%', justifyContent: 'center' }}
        >
          Sign out
        </button>
      </div>

    </nav>
  )
}
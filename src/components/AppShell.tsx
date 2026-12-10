// The signed-in app's frame (from the "Mobile Dashboard Views" design): a top
// bar with the menu button, logo, notifications and avatar, and a sidebar
// with the user, the main sections and the plan. On narrow screens the
// sidebar is a drawer opened from the menu button; on wide screens it stays
// open beside the page.
//
// Only Dashboard and Sign out work for now; the other links, the bell and
// the plan card are placeholders until their pages exist.
import { useEffect, useState, type ReactNode } from 'react'
import { Button, Icon, Logo } from '@cohortly/ui'
import type { User } from '../api'
import planArt from '../assets/illustrations/plan-card.webp'
import './AppShell.css'

const MAIN_NAV = [
  { icon: 'house', label: 'Dashboard', current: true },
  { icon: 'layers', label: 'Cohorts' },
  { icon: 'square-play', label: 'Content' },
  { icon: 'users', label: 'Enrollments' },
  { icon: 'credit-card', label: 'Payments' },
  { icon: 'chart-no-axes-column', label: 'Analytics' },
]

const ACCOUNT_NAV = [
  { icon: 'building', label: 'Organization' },
  { icon: 'settings', label: 'Settings' },
]

type NavItem = { icon: string; label: string; current?: boolean }

// "Moin Ahmed" → "MA"; falls back to the email's first letter.
function initials(user: User): string {
  const words = (user.name ?? '').trim().split(/\s+/).filter(Boolean)
  const letters = words.length ? words.slice(0, 2).map((word) => word[0]) : [user.email[0]]
  return letters.join('').toUpperCase()
}

function Avatar({ user, size = 36 }: { user: User; size?: number }) {
  return (
    <span className="app-avatar" style={{ width: size, height: size, fontSize: size * 0.4 }} aria-hidden="true">
      {initials(user)}
    </span>
  )
}

function NavList({ items }: { items: NavItem[] }) {
  return (
    <ul className="app-nav__list">
      {items.map((item) => (
        <li key={item.label}>
          <a className="app-nav__link" aria-current={item.current ? 'page' : undefined} aria-disabled={!item.current}>
            <Icon name={item.icon} size={20} />
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  )
}

// Smaller avatars and logo above phone width (matches the 768px CSS breakpoint).
const WIDE = '(min-width: 768px)'

function useWide() {
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches)
  useEffect(() => {
    const query = window.matchMedia(WIDE)
    const update = () => setWide(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return wide
}

function Sidebar({ user, open, onClose, onSignOut }: { user: User; open: boolean; onClose: () => void; onSignOut: () => void }) {
  const wide = useWide()
  return (
    <aside className="app-sidebar" data-open={open} aria-label="Main menu">
      <div className="app-sidebar__top">
        <Logo size={wide ? 22 : 26} />
        <button type="button" className="app-icon-button app-sidebar__close" onClick={onClose} aria-label="Close menu">
          <Icon name="x" size={22} />
        </button>
      </div>

      <div className="app-sidebar__user">
        <Avatar user={user} size={wide ? 36 : 44} />
        <div className="app-sidebar__user-text">
          <span className="app-sidebar__user-name">{user.name || user.email}</span>
          {user.name && <span className="app-sidebar__user-sub">{user.email}</span>}
        </div>
        <Icon name="chevron-down" size={18} />
      </div>

      <nav className="app-nav">
        <NavList items={MAIN_NAV} />
        <hr className="app-nav__divider" />
        <NavList items={ACCOUNT_NAV} />
      </nav>

      <div className="app-sidebar__bottom">
        <div className="app-plan">
          {/* The potted plant on its mint cloud, with the plan written on the cloud. */}
          <div className="app-plan__hero">
            <img className="app-plan__art" src={planArt} width={560} height={258} alt="" />
            <div className="app-plan__text">
              <p className="app-plan__name">Free Plan</p>
              <p className="app-plan__detail">Upgrade for more seats</p>
            </div>
          </div>
          <Button variant="primary" size="sm" icon="arrow-right" iconPosition="right" className="app-plan__button"
            style={{ background: 'var(--teal-deep)' }}>
            Manage Plan
          </Button>
        </div>
        <button type="button" className="app-nav__link app-sidebar__sign-out" onClick={onSignOut}>
          <Icon name="log-out" size={20} />
          Sign out
        </button>
      </div>
    </aside>
  )
}

export function AppShell({ user, onSignOut, children }: { user: User; onSignOut: () => void; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const wide = useWide()

  // Escape closes the drawer.
  useEffect(() => {
    if (!menuOpen) return
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [menuOpen])

  return (
    <div className="app-shell">
      <Sidebar user={user} open={menuOpen} onClose={() => setMenuOpen(false)} onSignOut={onSignOut} />
      {menuOpen && <div className="app-shell__scrim" onClick={() => setMenuOpen(false)} aria-hidden="true" />}

      <div className="app-shell__main">
        <header className="app-topbar">
          <button type="button" className="app-icon-button app-topbar__menu" onClick={() => setMenuOpen(true)}
            aria-label="Open menu" aria-expanded={menuOpen}>
            <Icon name="menu" size={24} />
          </button>
          <span className="app-topbar__logo"><Logo size={26} /></span>
          <div className="app-topbar__end">
            <span className="app-icon-button app-topbar__bell" aria-label="Notifications">
              <Icon name="bell" size={22} />
            </span>
            <Avatar user={user} size={wide ? 32 : 36} />
          </div>
        </header>
        <main className="app-shell__content">{children}</main>
      </div>
    </div>
  )
}

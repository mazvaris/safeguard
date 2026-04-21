import { Bell, Menu, Shield } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'

import { cn } from '@/lib/utils'

import { useSafeguardStore } from '../store'
import type { Role } from '../types'

const ROLE_HOME: Record<Role, string> = {
  'Care Worker': '/cw/dashboard',
  'Duty Manager': '/mgr/dashboard',
  Investigator: '/inv/dashboard',
  'Safeguarding Lead': '/lead/dashboard',
}

const NAV_BY_ROLE: Record<Role, { to: string; label: string }[]> = {
  'Care Worker': [
    { to: '/cw/dashboard', label: 'Dashboard' },
    { to: '/cases/new', label: 'Raise a concern' },
  ],
  'Duty Manager': [
    { to: '/mgr/dashboard', label: 'Dashboard' },
  ],
  Investigator: [{ to: '/inv/dashboard', label: 'Dashboard' }],
  'Safeguarding Lead': [{ to: '/lead/dashboard', label: 'Dashboard' }],
}

export function AppShell({ minimal = false }: { minimal?: boolean }) {
  const navigate = useNavigate()
  const activeRole = useSafeguardStore((s) => s.activeRole)
  const notifications = useSafeguardStore((s) => s.notifications)
  const easyReadMode = useSafeguardStore((s) => s.easyReadMode)
  const toggleEasyRead = useSafeguardStore((s) => s.toggleEasyRead)
  const unread = notifications.filter((n) => !n.read).length
  const [open, setOpen] = useState(false)

  return (
    <div className={cn('flex min-h-svh flex-col md:flex-row', easyReadMode && 'text-lg leading-relaxed')}>
      {!minimal && (
        <aside
          className={cn(
            'bg-sidebar text-sidebar-foreground border-sidebar-border flex flex-col border-r',
            open ? 'fixed inset-y-0 left-0 z-40 w-64 md:static' : 'hidden md:flex md:w-56'
          )}
        >
          <div className="border-sidebar-border flex items-center gap-2 border-b px-4 py-3">
            <Shield className="text-primary size-8 shrink-0" aria-hidden />
            <div className="min-w-0">
              <p className="text-muted-foreground truncate text-xs">Safeguard</p>
              <p className="truncate font-semibold">{activeRole}</p>
            </div>
          </div>
          <nav className="flex flex-1 flex-col gap-1 p-2">
            {NAV_BY_ROLE[activeRole].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'hover:bg-sidebar-accent rounded-md px-3 py-2 text-sm font-medium',
                    isActive && 'bg-sidebar-accent text-sidebar-accent-foreground'
                  )
                }
                onClick={() => setOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/la-directory"
              className={({ isActive }) =>
                cn(
                  'hover:bg-sidebar-accent rounded-md px-3 py-2 text-sm font-medium',
                  isActive && 'bg-sidebar-accent text-sidebar-accent-foreground'
                )
              }
              onClick={() => setOpen(false)}
            >
              LA directory
            </NavLink>
            <NavLink
              to="/notifications"
              className={({ isActive }) =>
                cn(
                  'hover:bg-sidebar-accent rounded-md px-3 py-2 text-sm font-medium',
                  isActive && 'bg-sidebar-accent text-sidebar-accent-foreground'
                )
              }
              onClick={() => setOpen(false)}
            >
              Notifications
            </NavLink>
            <button
              type="button"
              onClick={() => {
                toggleEasyRead()
              }}
              className="hover:bg-sidebar-accent text-muted-foreground rounded-md px-3 py-2 text-left text-sm"
            >
              Easy-read mode: {easyReadMode ? 'On' : 'Off'}
            </button>
            <Link
              to="/"
              className="text-muted-foreground hover:bg-sidebar-accent mt-auto rounded-md px-3 py-2 text-sm"
              onClick={() => setOpen(false)}
            >
              Change role
            </Link>
          </nav>
        </aside>
      )}

      {open && (
        <button
          type="button"
          className="bg-background/80 fixed inset-0 z-30 md:hidden"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-background/95 supports-backdrop-filter:bg-background/80 border-b backdrop-blur">
          <div className="flex h-14 items-center justify-between gap-4 px-4">
            <div className="flex items-center gap-2">
              {!minimal && (
                <button
                  type="button"
                  className="hover:bg-muted inline-flex rounded-md p-2 md:hidden"
                  onClick={() => setOpen(true)}
                  aria-label="Open menu"
                >
                  <Menu className="size-5" />
                </button>
              )}
              <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs font-medium">
                {activeRole}
              </span>
              {minimal && (
                <button
                  type="button"
                  className="text-muted-foreground text-sm underline-offset-4 hover:underline"
                  onClick={() => navigate(ROLE_HOME[activeRole])}
                >
                  Cancel
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/notifications"
                className="hover:bg-muted relative inline-flex rounded-md p-2"
                aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
              >
                <Bell className="size-5" />
                {unread > 0 && (
                  <span className="bg-destructive text-destructive-foreground absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

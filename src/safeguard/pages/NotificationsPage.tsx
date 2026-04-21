import { Link } from 'react-router-dom'

import { useSafeguardStore } from '../store'
import type { Role } from '../types'

export function NotificationsPage() {
  const activeRole = useSafeguardStore((s) => s.activeRole)
  const notifications = useSafeguardStore((s) => s.notifications)
  const markRead = useSafeguardStore((s) => s.markNotificationRead)
  const markAll = useSafeguardStore((s) => s.markAllNotificationsRead)

  const list = notifications.filter((n) => n.roles.includes(activeRole as Role))

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">Notifications</h1>
        {list.some((n) => !n.read) && (
          <button
            type="button"
            className="text-muted-foreground text-sm underline"
            onClick={() => markAll()}
          >
            Mark all read
          </button>
        )}
      </div>
      {list.length === 0 ? (
        <p className="text-muted-foreground text-sm">No notifications for this role.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {list.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => {
                  if (!n.read) markRead(n.id)
                }}
                className={`border-border hover:bg-muted/50 w-full rounded-xl border px-4 py-3 text-left text-sm ${
                  n.read ? 'opacity-70' : 'bg-card'
                }`}
              >
                <p className="font-medium">{n.message}</p>
                <p className="text-muted-foreground mt-1 text-xs">
                  {new Date(n.at).toLocaleString()}
                </p>
                {n.caseId && (
                  <Link
                    to={`/cases/${encodeURIComponent(n.caseId)}`}
                    className="text-primary mt-2 inline-block text-xs underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Open case
                  </Link>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

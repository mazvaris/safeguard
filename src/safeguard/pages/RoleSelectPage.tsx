import { useNavigate } from 'react-router-dom'

import { cn } from '@/lib/utils'

import { useSafeguardStore } from '../store'
import type { Role } from '../types'

const ROLES: { role: Role; description: string }[] = [
  {
    role: 'Care Worker',
    description: 'Raise concerns (Forms 1 & 2) and view submitted cases.',
  },
  {
    role: 'Duty Manager',
    description: 'Triage logged cases (Form 3) and view location cases.',
  },
  {
    role: 'Investigator',
    description: 'Complete investigations (Form 4) and upload evidence.',
  },
  {
    role: 'Safeguarding Lead',
    description: 'Assign investigators, close cases (Form 5), audit trail.',
  },
]

const ROLE_PATH: Record<Role, string> = {
  'Care Worker': '/cw/dashboard',
  'Duty Manager': '/mgr/dashboard',
  Investigator: '/inv/dashboard',
  'Safeguarding Lead': '/lead/dashboard',
}

export function RoleSelectPage() {
  const navigate = useNavigate()
  const setActiveRole = useSafeguardStore((s) => s.setActiveRole)

  return (
    <div className="bg-background flex min-h-svh flex-col items-center justify-center p-6">
      <div className="w-full max-w-lg space-y-8">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Safeguard</h1>
          <p className="text-muted-foreground text-sm">
            Choose a role to simulate. There is no login — selection is stored on this device only.
          </p>
        </div>
        <ul className="flex flex-col gap-3">
          {ROLES.map(({ role, description }) => (
            <li key={role}>
              <button
                type="button"
                onClick={() => {
                  setActiveRole(role)
                  navigate(ROLE_PATH[role], { replace: true })
                }}
                className={cn(
                  'border-border hover:bg-muted/80 w-full rounded-xl border px-4 py-4 text-left transition-colors',
                  'focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none'
                )}
              >
                <span className="font-medium">{role}</span>
                <p className="text-muted-foreground mt-1 text-sm">{description}</p>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

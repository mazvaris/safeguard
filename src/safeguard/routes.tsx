import { Navigate, Route, Routes } from 'react-router-dom'

import { AppShell } from './components/AppShell'
import { CaseConfirmationPage } from './pages/CaseConfirmationPage'
import { CaseDetailPage } from './pages/CaseDetailPage'
import { CWDashboard } from './pages/CWDashboard'
import { InvDashboard } from './pages/InvDashboard'
import { LADirectoryPage } from './pages/LADirectoryPage'
import { LeadDashboard } from './pages/LeadDashboard'
import { MgrDashboard } from './pages/MgrDashboard'
import { NewCaseWizard } from './pages/NewCaseWizard'
import { NotificationsPage } from './pages/NotificationsPage'
import { RoleSelectPage } from './pages/RoleSelectPage'

export function SafeguardRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RoleSelectPage />} />
      <Route element={<AppShell minimal />}>
        <Route path="/cases/new" element={<NewCaseWizard />} />
      </Route>
      <Route element={<AppShell />}>
        <Route path="/cw/dashboard" element={<CWDashboard />} />
        <Route path="/mgr/dashboard" element={<MgrDashboard />} />
        <Route path="/inv/dashboard" element={<InvDashboard />} />
        <Route path="/lead/dashboard" element={<LeadDashboard />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/la-directory" element={<LADirectoryPage />} />
        <Route path="/cases/:id/confirmation" element={<CaseConfirmationPage />} />
        <Route path="/cases/:id" element={<CaseDetailPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

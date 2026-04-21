import { BrowserRouter } from 'react-router-dom'

import { SafeguardRoutes } from './safeguard/routes'

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-svh bg-background text-foreground">
        <SafeguardRoutes />
      </div>
    </BrowserRouter>
  )
}

export default App

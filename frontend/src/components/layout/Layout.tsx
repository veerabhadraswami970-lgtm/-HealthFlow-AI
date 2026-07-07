import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Navbar } from './Navbar'
import { useUIStore } from '@/store/uiStore'
import { cn } from '@/lib/utils'

export function Layout() {
  const { sidebarCollapsed } = useUIStore()

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <Navbar />

      <main
        className={cn(
          'transition-all duration-300 pt-16',
          sidebarCollapsed ? 'pl-16' : 'pl-64'
        )}
      >
        <div className="min-h-[calc(100vh-4rem)] p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

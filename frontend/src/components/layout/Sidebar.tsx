import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store/uiStore'
import { useAuthStore } from '@/store/authStore'
import {
  LayoutDashboard,
  FileText,
  Pill,
  Hospital,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Activity,
  Stethoscope,
  Users,
  BarChart3,
  Settings,
  HeartPulse,
} from 'lucide-react'

interface NavItem {
  to: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  roles?: string[]
  badge?: string
}

const navItems: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/schemes', label: 'Health Schemes', icon: BookOpen },
  { to: '/prescriptions', label: 'Prescriptions', icon: FileText },
  { to: '/medicines', label: 'Medicines', icon: Pill },
  { to: '/hospitals', label: 'Hospitals & Blood', icon: Hospital },
]

const adminItems: NavItem[] = [
  { to: '/admin/users', label: 'Users', icon: Users, roles: ['admin'] },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3, roles: ['admin'] },
]

const doctorItems: NavItem[] = [
  { to: '/patients', label: 'My Patients', icon: Stethoscope, roles: ['doctor'] },
]

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebarCollapsed } = useUIStore()
  const { profile } = useAuthStore()
  const location = useLocation()

  const roleItems = [
    ...navItems,
    ...(profile?.role === 'doctor' ? doctorItems : []),
    ...(profile?.role === 'admin' ? [...doctorItems, ...adminItems] : []),
  ]

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-full flex flex-col',
        'bg-white dark:bg-slate-900 border-r border-border',
        'sidebar-transition shadow-sm',
        sidebarCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-border">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center shadow-glow-sm">
            <HeartPulse className="w-4 h-4 text-white" />
          </div>
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <p className="font-bold text-sm gradient-text truncate">HealthFlow AI</p>
              <p className="text-[10px] text-muted-foreground truncate">Healthcare Platform</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {!sidebarCollapsed && (
          <p className="px-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Main Menu
          </p>
        )}

        {roleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium',
                'transition-all duration-200 group relative',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-glow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              )
            }
            title={sidebarCollapsed ? item.label : undefined}
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={cn(
                    'flex-shrink-0 w-4 h-4',
                    isActive ? 'text-white' : 'text-muted-foreground group-hover:text-foreground'
                  )}
                />
                {!sidebarCollapsed && (
                  <span className="truncate">{item.label}</span>
                )}
                {sidebarCollapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md shadow-md opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap border border-border z-50 transition-opacity">
                    {item.label}
                  </div>
                )}
              </>
            )}
          </NavLink>
        ))}

        {!sidebarCollapsed && (
          <div className="pt-4">
            <p className="px-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Health Status
            </p>
            <div className="mx-3 p-3 rounded-lg bg-gradient-to-r from-blue-50 to-teal-50 dark:from-blue-950 dark:to-teal-950 border border-blue-100 dark:border-blue-900">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-xs font-medium text-blue-700 dark:text-blue-300">System Active</span>
              </div>
              <div className="h-1.5 bg-blue-100 dark:bg-blue-900 rounded-full overflow-hidden">
                <div className="h-full w-4/5 bg-gradient-to-r from-blue-500 to-teal-500 rounded-full animate-pulse-slow" />
              </div>
              <p className="text-[10px] text-muted-foreground mt-1.5">All services operational</p>
            </div>
          </div>
        )}
      </nav>

      {/* Bottom: Settings & Collapse */}
      <div className="border-t border-border p-2 space-y-1">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium',
              'transition-all duration-200 group',
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground'
            )
          }
          title={sidebarCollapsed ? 'Settings' : undefined}
        >
          <Settings className="flex-shrink-0 w-4 h-4" />
          {!sidebarCollapsed && <span>Settings</span>}
        </NavLink>

        <button
          onClick={toggleSidebarCollapsed}
          className="w-full flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  )
}

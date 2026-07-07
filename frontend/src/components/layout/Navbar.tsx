import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useUIStore } from '@/store/uiStore'
import { getInitials } from '@/lib/utils'
import { cn } from '@/lib/utils'
import {
  Bell,
  Search,
  Sun,
  Moon,
  Menu,
  LogOut,
  User,
  Settings,
  ChevronDown,
  HeartPulse,
  Shield,
  Stethoscope,
} from 'lucide-react'

const roleConfig = {
  admin: { label: 'Administrator', icon: Shield, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950 dark:text-purple-300' },
  doctor: { label: 'Doctor', icon: Stethoscope, color: 'text-teal-600 bg-teal-50 dark:bg-teal-950 dark:text-teal-300' },
  patient: { label: 'Patient', icon: User, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950 dark:text-blue-300' },
}

export function Navbar() {
  const { profile, user, logout } = useAuthStore()
  const { darkMode, toggleDarkMode, sidebarCollapsed, toggleSidebar } = useUIStore()
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notifOpen, setNotifOpen] = useState(false)

  const role = profile?.role || 'patient'
  const RoleConfig = roleConfig[role]

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/medicines?q=${encodeURIComponent(searchQuery)}`)
      setSearchQuery('')
    }
  }

  return (
    <header className="fixed top-0 right-0 left-0 z-30 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-border flex items-center">
      <div
        className={cn(
          'flex items-center transition-all duration-300',
          sidebarCollapsed ? 'pl-20' : 'pl-68'
        )}
        style={{ paddingLeft: sidebarCollapsed ? '5rem' : '17rem' }}
      />

      <div className="flex-1 flex items-center gap-4 px-4">
        {/* Mobile menu toggle */}
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-lg hover:bg-accent transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search medicines, hospitals, schemes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn(
                'w-full pl-9 pr-4 py-2 text-sm rounded-lg',
                'bg-muted border border-transparent',
                'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary',
                'placeholder:text-muted-foreground transition-all'
              )}
            />
          </div>
        </form>

        <div className="flex items-center gap-2 ml-auto">
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-popover border border-border rounded-xl shadow-lg z-50 overflow-hidden animate-fade-in">
                <div className="p-4 border-b border-border">
                  <h3 className="font-semibold text-sm">Notifications</h3>
                </div>
                <div className="p-3 text-sm text-muted-foreground text-center py-8">
                  <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p>No new notifications</p>
                </div>
              </div>
            )}
          </div>

          {/* Profile Menu */}
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-accent transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {profile?.displayName ? getInitials(profile.displayName) : <User className="w-3 h-3" />}
              </div>
              <div className="hidden sm:block text-left min-w-0">
                <p className="text-xs font-medium truncate max-w-24">
                  {profile?.displayName || user?.email?.split('@')[0] || 'User'}
                </p>
                <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full font-medium', RoleConfig.color)}>
                  {RoleConfig.label}
                </span>
              </div>
              <ChevronDown className="w-3 h-3 text-muted-foreground flex-shrink-0" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-popover border border-border rounded-xl shadow-lg z-50 overflow-hidden animate-fade-in">
                <div className="p-4 border-b border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white font-bold">
                      {profile?.displayName ? getInitials(profile.displayName) : <User className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">
                        {profile?.displayName || 'User'}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                    </div>
                  </div>
                </div>
                <div className="p-2">
                  <Link
                    to="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors"
                  >
                    <User className="w-4 h-4" />
                    My Profile
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </Link>
                  <div className="border-t border-border my-1" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg hover:bg-red-50 dark:hover:bg-red-950 text-red-600 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

import { useAuthStore } from '@/store/authStore'
import { useUIStore } from '@/store/uiStore'
import { Card, Badge, Button } from '@/components/ui'
import { getInitials, formatDate } from '@/lib/utils'
import {
  User,
  Mail,
  Phone,
  Shield,
  Calendar,
  Sun,
  Moon,
  BellRing,
  Key,
  LogOut,
  CheckCircle,
  AlertCircle,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export function SettingsPage() {
  const { profile, user, logout, resendVerification } = useAuthStore()
  const { darkMode, toggleDarkMode } = useUIStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile Card */}
      <Card>
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white text-2xl font-black flex-shrink-0">
            {profile?.displayName ? getInitials(profile.displayName) : <User className="w-8 h-8" />}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-black">{profile?.displayName || 'User'}</h2>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant={profile?.role === 'admin' ? 'warning' : profile?.role === 'doctor' ? 'info' : 'success'}>
                <Shield className="w-3 h-3" /> {profile?.role || 'Patient'}
              </Badge>
              {user?.emailVerified ? (
                <Badge variant="success"><CheckCircle className="w-3 h-3" /> Verified</Badge>
              ) : (
                <Badge variant="error"><AlertCircle className="w-3 h-3" /> Unverified</Badge>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Profile Details */}
      <Card title="Account Details">
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-3 rounded-xl bg-muted/50">
            <Mail className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Email</p>
              <p className="text-sm font-medium">{user?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-3 rounded-xl bg-muted/50">
            <User className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Display Name</p>
              <p className="text-sm font-medium">{profile?.displayName || 'Not set'}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-3 rounded-xl bg-muted/50">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Member Since</p>
              <p className="text-sm font-medium">{formatDate(profile?.createdAt)}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Email Verification */}
      {!user?.emailVerified && (
        <Card>
          <div className="flex items-center gap-4 p-4 rounded-xl bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-900">
            <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-sm">Email not verified</p>
              <p className="text-xs text-muted-foreground">Verify your email to access all features</p>
            </div>
            <Button size="sm" onClick={resendVerification}>
              Resend Link
            </Button>
          </div>
        </Card>
      )}

      {/* Preferences */}
      <Card title="Preferences">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-3">
              {darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              <div>
                <p className="text-sm font-medium">Dark Mode</p>
                <p className="text-xs text-muted-foreground">Toggle dark/light theme</p>
              </div>
            </div>
            <button
              onClick={toggleDarkMode}
              className={`relative w-11 h-6 rounded-full transition-colors ${
                darkMode ? 'bg-primary' : 'bg-muted'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                  darkMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </Card>

      {/* Danger Zone */}
      <Card title="Account Actions">
        <div className="space-y-3">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 p-4 rounded-xl border border-red-200 dark:border-red-900 hover:bg-red-50 dark:hover:bg-red-950 text-red-600 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <div className="text-left">
              <p className="text-sm font-medium">Sign Out</p>
              <p className="text-xs opacity-70">Log out of your account</p>
            </div>
          </button>
        </div>
      </Card>
    </div>
  )
}

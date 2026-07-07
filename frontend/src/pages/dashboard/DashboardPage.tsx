import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/store/authStore'
import { apiGet } from '@/lib/api'
import { StatCard, Card } from '@/components/ui'
import { CardSkeleton } from '@/components/ui/LoadingSpinner'
import { ErrorState } from '@/components/ui/ErrorState'
import { formatDate } from '@/lib/utils'
import {
  FileText,
  Pill,
  Hospital,
  BookOpen,
  Activity,
  ArrowRight,
  HeartPulse,
  Shield,
  CheckCircle,
  Clock,
} from 'lucide-react'
import { Link } from 'react-router-dom'

interface DashboardStats {
  prescriptions?: { items: unknown[]; total: number }
  schemes?: { items: unknown[]; total: number }
}

export function DashboardPage() {
  const { profile, user } = useAuthStore()

  const { data: prescriptions, isLoading: loadingPrx } = useQuery({
    queryKey: ['prescriptions', 'recent'],
    queryFn: () => apiGet<{ items: unknown[]; total: number }>('/prescriptions/history?page=1&page_size=5'),
    staleTime: 5 * 60 * 1000,
  })

  const { data: schemes, isLoading: loadingSchemes } = useQuery({
    queryKey: ['schemes', 'recent'],
    queryFn: () => apiGet<{ schemes: unknown[]; total: number }>('/schemes/recommendations?limit=3'),
    staleTime: 10 * 60 * 1000,
  })

  const hour = new Date().getHours()
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  const quickActions = [
    { to: '/prescriptions/upload', label: 'Upload Prescription', icon: FileText, color: 'from-blue-500 to-blue-600', emoji: '📋' },
    { to: '/schemes', label: 'Find Health Schemes', icon: BookOpen, color: 'from-purple-500 to-purple-600', emoji: '🏛️' },
    { to: '/medicines', label: 'Search Medicines', icon: Pill, color: 'from-emerald-500 to-emerald-600', emoji: '💊' },
    { to: '/hospitals', label: 'Find Hospitals', icon: Hospital, color: 'from-red-500 to-red-600', emoji: '🏥' },
  ]

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black">
            {greeting}, {profile?.displayName?.split(' ')[0] || 'User'} 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's an overview of your health platform activity
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-900">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">All systems operational</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Prescriptions"
          value={loadingPrx ? '—' : prescriptions?.total ?? 0}
          icon={<FileText className="w-5 h-5 text-white" />}
          gradient="from-blue-500 to-blue-700"
          description="AI-analyzed prescriptions"
        />
        <StatCard
          title="Available Schemes"
          value="50+"
          icon={<Shield className="w-5 h-5 text-white" />}
          gradient="from-purple-500 to-purple-700"
          description="Government health schemes"
        />
        <StatCard
          title="Medicine Database"
          value="10K+"
          icon={<Pill className="w-5 h-5 text-white" />}
          gradient="from-emerald-500 to-teal-600"
          description="Medicines in our catalog"
        />
        <StatCard
          title="Nearby Hospitals"
          value="500+"
          icon={<Hospital className="w-5 h-5 text-white" />}
          gradient="from-rose-500 to-red-600"
          description="Hospitals & blood banks"
        />
      </div>

      {/* Quick Actions */}
      <Card title="Quick Actions" subtitle="Common tasks at your fingertips">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {quickActions.map((action) => (
            <Link
              key={action.to}
              to={action.to}
              className="flex flex-col items-center gap-3 p-5 rounded-xl bg-gradient-to-br border border-border hover:border-primary/40 hover:shadow-glow-sm transition-all duration-200 card-hover group"
            >
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-200`}>
                <span className="text-xl">{action.emoji}</span>
              </div>
              <span className="text-xs font-semibold text-center leading-tight">
                {action.label}
              </span>
            </Link>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Prescriptions */}
        <Card
          title="Recent Prescriptions"
          subtitle="Your latest prescription uploads"
          actions={
            <Link to="/prescriptions" className="text-xs text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          }
        >
          {loadingPrx ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-3 animate-pulse">
                  <div className="w-10 h-10 rounded-lg bg-muted flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-muted rounded w-3/4" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : prescriptions?.items?.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No prescriptions yet</p>
              <Link to="/prescriptions/upload" className="text-primary text-sm hover:underline mt-1 inline-block">
                Upload your first prescription →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {(prescriptions?.items as Array<Record<string, unknown>> || []).map((prx) => (
                <div key={prx.id as string} className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    prx.status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-950' :
                    prx.status === 'processing' ? 'bg-amber-100 dark:bg-amber-950' : 'bg-muted'
                  }`}>
                    {prx.status === 'completed' ? (
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Clock className="w-4 h-4 text-amber-600" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {(prx.diagnosis as string) || `Prescription ${(prx.id as string).slice(0, 8)}...`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(prx.createdAt as string)} · {(prx.medicines as unknown[])?.length || 0} medicines
                    </p>
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                    prx.status === 'completed' ? 'status-active' :
                    prx.status === 'processing' ? 'status-pending' : 'status-info'
                  }`}>
                    {prx.status as string}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Recommended Schemes */}
        <Card
          title="Recommended Schemes"
          subtitle="Government schemes you may qualify for"
          actions={
            <Link to="/schemes" className="text-xs text-primary hover:underline flex items-center gap-1">
              Explore all <ArrowRight className="w-3 h-3" />
            </Link>
          }
        >
          {loadingSchemes ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-3 animate-pulse">
                  <div className="w-10 h-10 rounded-lg bg-muted flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-muted rounded w-3/4" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : !schemes?.schemes?.length ? (
            <div className="text-center py-8">
              <BookOpen className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No scheme recommendations yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {(schemes.schemes as Array<Record<string, unknown>>).map((scheme) => (
                <Link
                  key={scheme.id as string}
                  to={`/schemes/${scheme.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-950 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">
                      {scheme.name as string}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {scheme.category as string} · {scheme.isNational ? 'National' : scheme.state as string}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Account Status */}
      {user && !user.emailVerified && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-900 flex items-center gap-4">
          <Activity className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
              Please verify your email address
            </p>
            <p className="text-xs text-amber-600 dark:text-amber-400">
              Check your inbox for a verification link to unlock all features.
            </p>
          </div>
          <Link to="/verify-email" className="text-xs font-medium text-amber-700 dark:text-amber-300 hover:underline whitespace-nowrap">
            Verify now →
          </Link>
        </div>
      )}
    </div>
  )
}

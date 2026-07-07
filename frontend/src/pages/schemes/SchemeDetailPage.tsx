import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { apiGet } from '@/lib/api'
import { GovernmentScheme } from '@/types'
import { Card, Badge, Button } from '@/components/ui'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorState } from '@/components/ui/ErrorState'
import { formatCurrency } from '@/lib/utils'
import {
  ArrowLeft,
  Globe,
  MapPin,
  CheckCircle,
  FileText,
  ExternalLink,
  IndianRupee,
  Users,
  Info,
} from 'lucide-react'

export function SchemeDetailPage() {
  const { id } = useParams<{ id: string }>()

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['scheme', id],
    queryFn: () => apiGet<{ scheme: GovernmentScheme }>(`/schemes/${id}`),
    enabled: !!id,
  })

  if (isLoading) return <LoadingSpinner size="lg" text="Loading scheme details..." className="py-24" />
  if (error) return <ErrorState onRetry={() => refetch()} message="Failed to load scheme details" />
  if (!data?.scheme) return <ErrorState type="empty" title="Scheme not found" />

  const scheme = data.scheme

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <Link to="/schemes" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Schemes
      </Link>

      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-8 text-white">
        <div className="flex items-start gap-3 mb-3">
          <Badge variant="default" className="bg-white/20 text-white border-none">
            {scheme.isNational ? (
              <><Globe className="w-3 h-3" /> National Scheme</>
            ) : (
              <><MapPin className="w-3 h-3" /> {scheme.state}</>
            )}
          </Badge>
          <Badge variant="default" className="bg-white/20 text-white border-none">
            {scheme.category}
          </Badge>
        </div>
        <h1 className="text-3xl font-black mb-3">{scheme.name}</h1>
        <p className="text-white/80 text-base leading-relaxed">{scheme.description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {scheme.maxIncome && (
          <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center">
              <IndianRupee className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Max Income</p>
              <p className="text-lg font-black">{formatCurrency(scheme.maxIncome)}</p>
            </div>
          </div>
        )}
        <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Target Groups</p>
            <p className="text-sm font-semibold">{scheme.targetGroups?.join(', ') || 'All'}</p>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-950 flex items-center justify-center">
            <Info className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Status</p>
            <p className="text-sm font-semibold text-emerald-600">Active</p>
          </div>
        </div>
      </div>

      {/* Benefits */}
      {scheme.benefits?.length > 0 && (
        <Card title="Benefits" subtitle="What this scheme offers">
          <ul className="space-y-3">
            {scheme.benefits.map((benefit, i) => (
              <li key={i} className="flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span className="text-sm">{benefit}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Eligibility */}
      {scheme.eligibilityCriteria?.length > 0 && (
        <Card title="Eligibility Criteria" subtitle="Who can apply for this scheme">
          <ul className="space-y-3">
            {scheme.eligibilityCriteria.map((criteria, i) => (
              <li key={i} className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-950 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-[10px] font-bold text-blue-600">{i + 1}</span>
                </div>
                <span className="text-sm">{criteria}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Required Documents */}
      {scheme.documentsRequired?.length > 0 && (
        <Card title="Documents Required" subtitle="Documents needed to apply">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {scheme.documentsRequired.map((doc, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">{doc}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Application Process */}
      {scheme.applicationProcess && (
        <Card title="How to Apply">
          <p className="text-sm leading-relaxed">{scheme.applicationProcess}</p>
        </Card>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <Link to="/schemes/eligibility">
          <Button icon={<CheckCircle className="w-4 h-4" />}>
            Check My Eligibility
          </Button>
        </Link>
        {scheme.officialUrl && (
          <a href={scheme.officialUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" icon={<ExternalLink className="w-4 h-4" />}>
              Official Website
            </Button>
          </a>
        )}
      </div>
    </div>
  )
}

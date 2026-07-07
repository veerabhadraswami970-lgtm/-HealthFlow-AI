import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { apiGet } from '@/lib/api'
import { MedicineDetail, MedicineAlternative, PaginatedResponse } from '@/types'
import { Card, Badge, Button } from '@/components/ui'
import { CardSkeleton, LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorState } from '@/components/ui/ErrorState'
import { formatCurrency } from '@/lib/utils'
import {
  Search,
  Pill,
  ArrowRight,
  ArrowLeft,
  Shield,
  AlertTriangle,
  CheckCircle,
  IndianRupee,
  Factory,
  Beaker,
  Repeat,
  ChevronRight,
  Info,
} from 'lucide-react'

// ── Medicine Search Page ─────────────────────────────────────────
export function MedicinesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  const [query, setQuery] = useState(initialQuery)

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['medicines', query],
    queryFn: () =>
      apiGet<PaginatedResponse<MedicineDetail>>('/medicines/search', {
        q: query || undefined,
        page: 1,
        page_size: 20,
      }),
    staleTime: 5 * 60 * 1000,
    enabled: query.length >= 2,
  })

  const { data: autocomplete } = useQuery({
    queryKey: ['medicines-autocomplete', query],
    queryFn: () =>
      apiGet<{ suggestions: Array<{ id: string; name: string; brand?: string }> }>(
        '/medicines/autocomplete',
        { q: query }
      ),
    enabled: query.length >= 2,
    staleTime: 30 * 1000,
  })

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <Pill className="w-5 h-5 text-white" />
          </div>
          Medicine Intelligence
        </h1>
        <p className="text-muted-foreground mt-1">Search medicines, view details, and find affordable alternatives</p>
      </div>

      {/* Search */}
      <Card>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search medicines by name, brand, or composition..."
            className="w-full pl-10 pr-4 h-11 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
          />
        </div>

        {/* Autocomplete Suggestions */}
        {autocomplete?.suggestions && autocomplete.suggestions.length > 0 && query.length >= 2 && (
          <div className="mt-2 border border-border rounded-xl overflow-hidden divide-y divide-border">
            {autocomplete.suggestions.map((s) => (
              <Link
                key={s.id}
                to={`/medicines/${s.id}`}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-accent transition-colors"
              >
                <Pill className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-sm font-medium">{s.name}</span>
                {s.brand && <span className="text-xs text-muted-foreground">({s.brand})</span>}
                <ChevronRight className="w-3 h-3 text-muted-foreground ml-auto" />
              </Link>
            ))}
          </div>
        )}
      </Card>

      {/* Results */}
      {query.length < 2 ? (
        <Card>
          <div className="text-center py-16">
            <div className="w-20 h-20 rounded-2xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center mx-auto mb-4">
              <Pill className="w-10 h-10 text-emerald-400" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Search for a medicine</h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              Type at least 2 characters to search our database of 10,000+ medicines
            </p>
          </div>
        </Card>
      ) : isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : error ? (
        <ErrorState onRetry={() => refetch()} message="Failed to search medicines" />
      ) : !data?.items?.length ? (
        <ErrorState type="empty" title="No medicines found" message={`No results for "${query}"`} />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">{data.total} medicines found</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.items.map((med) => (
              <Link
                key={med.id}
                to={`/medicines/${med.id}`}
                className="group bg-card border border-border rounded-2xl p-5 card-hover shadow-card"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center flex-shrink-0">
                    <Pill className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-sm group-hover:text-primary transition-colors truncate">
                      {med.name}
                    </h3>
                    {med.brand && (
                      <p className="text-xs text-muted-foreground truncate">{med.brand}</p>
                    )}
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                </div>

                {med.genericName && (
                  <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                    <Beaker className="w-3 h-3" /> {med.genericName}
                  </p>
                )}

                {med.uses?.length > 0 && (
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                    {med.uses.join(', ')}
                  </p>
                )}

                <div className="flex items-center gap-2 flex-wrap">
                  {med.price && (
                    <Badge variant="success">
                      <IndianRupee className="w-2.5 h-2.5" /> ₹{med.price}
                    </Badge>
                  )}
                  {med.category && <Badge variant="info">{med.category}</Badge>}
                  {med.requiresPrescription && (
                    <Badge variant="warning">
                      <Shield className="w-2.5 h-2.5" /> Rx
                    </Badge>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// ── Medicine Detail Page ─────────────────────────────────────────
export function MedicineDetailPage() {
  const { id } = useParams<{ id: string }>()

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['medicine', id],
    queryFn: () => apiGet<{ medicine: MedicineDetail }>(`/medicines/${id}`),
    enabled: !!id,
  })

  const { data: altData, isLoading: altLoading } = useQuery({
    queryKey: ['medicine-alternatives', id],
    queryFn: () =>
      apiGet<{ alternatives: MedicineAlternative[]; total: number }>(
        `/medicines/${id}/alternatives`
      ),
    enabled: !!id,
  })

  if (isLoading) return <LoadingSpinner size="lg" text="Loading medicine..." className="py-24" />
  if (error) return <ErrorState onRetry={() => refetch()} />
  if (!data?.medicine) return <ErrorState type="empty" title="Medicine not found" />

  const med = data.medicine

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <Link to="/medicines" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Search
      </Link>

      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-8 text-white">
        <div className="flex items-start gap-3 mb-2">
          {med.requiresPrescription && (
            <Badge variant="default" className="bg-white/20 text-white border-none">
              <Shield className="w-3 h-3" /> Prescription Required
            </Badge>
          )}
          {med.category && (
            <Badge variant="default" className="bg-white/20 text-white border-none">{med.category}</Badge>
          )}
        </div>
        <h1 className="text-3xl font-black mb-1">{med.name}</h1>
        {med.genericName && <p className="text-white/70 text-sm">Generic: {med.genericName}</p>}
        {med.brand && <p className="text-white/70 text-sm">Brand: {med.brand}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {med.price && (
          <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center">
              <IndianRupee className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Price</p>
              <p className="text-2xl font-black">{formatCurrency(med.price)}</p>
            </div>
          </div>
        )}
        {med.manufacturer && (
          <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
              <Factory className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Manufacturer</p>
              <p className="text-sm font-semibold">{med.manufacturer}</p>
            </div>
          </div>
        )}
        {med.composition && (
          <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-950 flex items-center justify-center">
              <Beaker className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Composition</p>
              <p className="text-sm font-semibold">{med.composition}</p>
            </div>
          </div>
        )}
      </div>

      {/* Uses */}
      {med.uses?.length > 0 && (
        <Card title="Uses" subtitle="What this medicine is used for">
          <ul className="space-y-2">
            {med.uses.map((use, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span className="text-sm">{use}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Side Effects */}
      {med.sideEffects?.length > 0 && (
        <Card title="Side Effects" subtitle="Possible side effects to be aware of">
          <ul className="space-y-2">
            {med.sideEffects.map((effect, i) => (
              <li key={i} className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                <span className="text-sm">{effect}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Dosage */}
      {med.dosage && (
        <Card title="Recommended Dosage">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 dark:bg-blue-950 border border-blue-100 dark:border-blue-900">
            <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm">{med.dosage}</p>
          </div>
        </Card>
      )}

      {/* Alternatives */}
      <Card
        title="Medicine Alternatives"
        subtitle="More affordable or equivalent options"
        actions={
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Repeat className="w-3 h-3" />
            {altData?.total || 0} alternatives
          </div>
        }
      >
        {altLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : !altData?.alternatives?.length ? (
          <div className="text-center py-8">
            <Repeat className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No alternatives found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {altData.alternatives.map((alt) => (
              <div
                key={alt.id}
                className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border"
              >
                <div>
                  <p className="font-semibold text-sm">{alt.alternativeName}</p>
                  <p className="text-xs text-muted-foreground">
                    {alt.genericName} · {alt.manufacturer}
                  </p>
                </div>
                <div className="text-right">
                  {alt.price && (
                    <p className="text-sm font-bold text-emerald-600">{formatCurrency(alt.price)}</p>
                  )}
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <span>{Math.round(alt.similarityScore * 100)}% match</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { apiGet } from '@/lib/api'
import { GovernmentScheme, PaginatedResponse } from '@/types'
import { Card, Badge, Button, Input } from '@/components/ui'
import { CardSkeleton } from '@/components/ui/LoadingSpinner'
import { ErrorState } from '@/components/ui/ErrorState'
import { INDIAN_STATES, formatCurrency, truncate } from '@/lib/utils'
import {
  Search,
  Filter,
  BookOpen,
  ArrowRight,
  MapPin,
  Users,
  IndianRupee,
  Globe,
  CheckCircle,
  ChevronDown,
} from 'lucide-react'

export function SchemesPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [state, setState] = useState('')
  const [page, setPage] = useState(1)
  const [showFilters, setShowFilters] = useState(false)

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['schemes', query, category, state, page],
    queryFn: () =>
      apiGet<PaginatedResponse<GovernmentScheme>>('/schemes/search', {
        q: query || undefined,
        category: category || undefined,
        state: state || undefined,
        page,
        page_size: 12,
      }),
    staleTime: 5 * 60 * 1000,
  })

  const categories = ['Health Insurance', 'Maternal Health', 'Rural Health', 'Child Health', 'Disability', 'Senior Citizen']

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            Government Health Schemes
          </h1>
          <p className="text-muted-foreground mt-1">Explore government healthcare programs and check your eligibility</p>
        </div>
        <Link to="/schemes/eligibility">
          <Button variant="primary" icon={<CheckCircle className="w-4 h-4" />}>
            Check Eligibility
          </Button>
        </Link>
      </div>

      {/* Search & Filters */}
      <Card>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1) }}
              placeholder="Search schemes by name, description..."
              className="w-full pl-10 pr-4 h-10 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            />
          </div>
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            icon={<Filter className="w-4 h-4" />}
          >
            Filters
            <ChevronDown className={`w-3 h-3 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </Button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-border animate-fade-in">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Category</label>
              <select
                value={category}
                onChange={(e) => { setCategory(e.target.value); setPage(1) }}
                className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">State</label>
              <select
                value={state}
                onChange={(e) => { setState(e.target.value); setPage(1) }}
                className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="">All States (National)</option>
                {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        )}
      </Card>

      {/* Results */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : error ? (
        <ErrorState onRetry={() => refetch()} message="Failed to load schemes" />
      ) : !data?.items?.length ? (
        <ErrorState
          type="empty"
          title="No schemes found"
          message={query ? `No schemes match "${query}". Try a different search.` : 'No government schemes available at the moment.'}
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Showing {data.items.length} of {data.total} schemes
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.items.map((scheme) => (
              <Link
                key={scheme.id}
                to={`/schemes/${scheme.id}`}
                className="group bg-card border border-border rounded-2xl p-5 card-hover shadow-card"
              >
                <div className="flex items-start justify-between mb-3">
                  <Badge variant={scheme.isNational ? 'info' : 'success'}>
                    {scheme.isNational ? (
                      <><Globe className="w-3 h-3" /> National</>
                    ) : (
                      <><MapPin className="w-3 h-3" /> {scheme.state}</>
                    )}
                  </Badge>
                  <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </div>
                <h3 className="font-bold text-sm mb-2 group-hover:text-primary transition-colors line-clamp-2">
                  {scheme.name}
                </h3>
                <p className="text-xs text-muted-foreground mb-4 line-clamp-3">
                  {scheme.description}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-medium">
                    {scheme.category}
                  </span>
                  {scheme.maxIncome && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-medium flex items-center gap-0.5">
                      <IndianRupee className="w-2.5 h-2.5" />
                      {formatCurrency(scheme.maxIncome)}
                    </span>
                  )}
                  {scheme.targetGroups?.length > 0 && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-medium flex items-center gap-0.5">
                      <Users className="w-2.5 h-2.5" />
                      {scheme.targetGroups.slice(0, 2).join(', ')}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {data.hasMore && (
            <div className="flex justify-center pt-4">
              <Button variant="outline" onClick={() => setPage(page + 1)}>
                Load More Schemes
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

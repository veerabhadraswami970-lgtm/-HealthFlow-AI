import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { apiPost } from '@/lib/api'
import { EligibilityCheckRequest, EligibilityResult } from '@/types'
import { Card, Badge, Button } from '@/components/ui'
import { INDIAN_STATES, formatCurrency } from '@/lib/utils'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  IndianRupee,
  MapPin,
  Activity,
  Search,
} from 'lucide-react'

export function EligibilityPage() {
  const [form, setForm] = useState<EligibilityCheckRequest>({
    age: 30,
    annualIncome: 200000,
    state: 'Tamil Nadu',
    category: 'General',
    hasDisability: false,
    isBPL: false,
    gender: 'male',
    occupation: '',
  })

  const mutation = useMutation({
    mutationFn: (data: EligibilityCheckRequest) =>
      apiPost<{ results: EligibilityResult[]; eligibleCount: number; totalSchemes: number }>(
        '/schemes/eligibility',
        data
      ),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    mutation.mutate(form)
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <Link to="/schemes" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Schemes
      </Link>

      <div>
        <h1 className="text-2xl font-black flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-white" />
          </div>
          Eligibility Checker
        </h1>
        <p className="text-muted-foreground mt-1">Enter your details to find schemes you qualify for</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <Card title="Your Details">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1.5">Age</label>
                  <input
                    type="number"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                    className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    min={0}
                    max={120}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1.5">Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1.5">Annual Income (₹)</label>
                <input
                  type="number"
                  value={form.annualIncome}
                  onChange={(e) => setForm({ ...form, annualIncome: Number(e.target.value) })}
                  className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  min={0}
                />
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1.5">State</label>
                <select
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1.5">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  {['General', 'SC', 'ST', 'OBC', 'EWS'].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isBPL}
                    onChange={(e) => setForm({ ...form, isBPL: e.target.checked })}
                    className="w-4 h-4 rounded border-input"
                  />
                  <span className="text-sm">BPL Card Holder</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.hasDisability}
                    onChange={(e) => setForm({ ...form, hasDisability: e.target.checked })}
                    className="w-4 h-4 rounded border-input"
                  />
                  <span className="text-sm">Disability</span>
                </label>
              </div>

              <Button
                type="submit"
                loading={mutation.isPending}
                className="w-full"
                icon={<Search className="w-4 h-4" />}
              >
                Check Eligibility
              </Button>
            </form>
          </Card>
        </div>

        {/* Results */}
        <div className="lg:col-span-3">
          {mutation.isPending ? (
            <Card>
              <div className="text-center py-12">
                <Activity className="w-10 h-10 text-primary animate-spin mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">Checking your eligibility across all schemes...</p>
              </div>
            </Card>
          ) : mutation.data ? (
            <div className="space-y-4">
              {/* Summary */}
              <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-6 text-white">
                <p className="text-sm text-white/80 mb-1">Eligibility Results</p>
                <p className="text-3xl font-black">
                  {mutation.data.eligibleCount} of {mutation.data.totalSchemes}
                </p>
                <p className="text-white/70 text-sm mt-1">schemes you may qualify for</p>
              </div>

              {/* Results List */}
              {mutation.data.results.map((result) => (
                <div
                  key={result.schemeId}
                  className={`bg-card border rounded-xl p-5 ${
                    result.isEligible ? 'border-emerald-200 dark:border-emerald-900' : 'border-border'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <Link
                        to={`/schemes/${result.schemeId}`}
                        className="font-semibold text-sm hover:text-primary transition-colors"
                      >
                        {result.schemeName}
                      </Link>
                    </div>
                    <Badge variant={result.isEligible ? 'success' : 'error'}>
                      {result.isEligible ? (
                        <><CheckCircle className="w-3 h-3" /> Eligible</>
                      ) : (
                        <><XCircle className="w-3 h-3" /> Not Eligible</>
                      )}
                    </Badge>
                  </div>

                  {/* Score Bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Match Score</span>
                      <span>{Math.round(result.eligibilityScore)}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          result.isEligible ? 'bg-emerald-500' : 'bg-red-400'
                        }`}
                        style={{ width: `${result.eligibilityScore}%` }}
                      />
                    </div>
                  </div>

                  {result.reasons.length > 0 && (
                    <ul className="space-y-1">
                      {result.reasons.map((reason, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                          <AlertCircle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                          {reason}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <Card>
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                  <Search className="w-7 h-7 text-muted-foreground/50" />
                </div>
                <h3 className="font-semibold mb-1">Enter your details</h3>
                <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                  Fill in the form on the left to check which government health schemes you're eligible for.
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

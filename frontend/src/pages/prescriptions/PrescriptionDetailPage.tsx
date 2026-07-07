import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiGet, apiPost } from '@/lib/api'
import { Prescription } from '@/types'
import { Card, Badge, Button } from '@/components/ui'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorState } from '@/components/ui/ErrorState'
import { formatDateTime } from '@/lib/utils'
import {
  Image,
  Pill,
  QrCode,
  Loader2,
} from 'lucide-react'

export function PrescriptionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['prescription', id],
    queryFn: () => apiGet<{ prescription: Prescription }>(`/prescriptions/${id}`),
    enabled: !!id,
    refetchInterval: (query) => {
      const prx = query.state.data?.prescription
      return prx?.status === 'processing' ? 3000 : false
    },
  })

  const qrMutation = useMutation({
    mutationFn: () => apiPost<{ qrUrl: string }>(`/prescriptions/qr/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prescription', id] })
    },
  })

  if (isLoading) return <LoadingSpinner size="lg" text="Loading prescription..." className="py-24" />
  if (error) return <ErrorState onRetry={() => refetch()} />
  if (!data?.prescription) return <ErrorState type="empty" title="Prescription not found" />

  const prx = data.prescription

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <Link to="/prescriptions" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        ← Back to Prescriptions
      </Link>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-black">{prx.diagnosis || 'Prescription Details'}</h1>
          <p className="text-muted-foreground text-sm mt-1">{formatDateTime(prx.createdAt)}</p>
        </div>
        <Badge variant={prx.status === 'completed' ? 'success' : prx.status === 'processing' ? 'warning' : 'info'}>
          {prx.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Image */}
        <Card title="Prescription Image">
          {prx.imageUrl ? (
            <img src={prx.imageUrl} alt="Prescription" className="w-full rounded-lg" />
          ) : (
            <div className="h-48 bg-muted rounded-lg flex items-center justify-center">
              <Image className="w-10 h-10 text-muted-foreground/40" />
            </div>
          )}
        </Card>

        {/* Medicines */}
        <Card title="Detected Medicines" subtitle={`${prx.medicines?.length || 0} medicines found`}>
          {prx.status === 'processing' ? (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">AI is analyzing your prescription...</p>
            </div>
          ) : prx.medicines?.length > 0 ? (
            <div className="space-y-3">
              {prx.medicines.map((med, i) => (
                <div key={i} className="p-3 rounded-xl bg-muted/50 border border-border">
                  <div className="flex items-center gap-2 mb-1">
                    <Pill className="w-4 h-4 text-blue-500" />
                    <span className="font-semibold text-sm">{med.name}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-2 text-xs text-muted-foreground">
                    {med.dosage && <div>Dosage: <span className="text-foreground font-medium">{med.dosage}</span></div>}
                    {med.frequency && <div>Frequency: <span className="text-foreground font-medium">{med.frequency}</span></div>}
                    {med.duration && <div>Duration: <span className="text-foreground font-medium">{med.duration}</span></div>}
                    {med.instructions && <div>Notes: <span className="text-foreground font-medium">{med.instructions}</span></div>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">No medicines detected yet</p>
            </div>
          )}
        </Card>
      </div>

      {/* Diagnosis */}
      {prx.diagnosis && (
        <Card title="Diagnosis">
          <p className="text-sm">{prx.diagnosis}</p>
        </Card>
      )}

      {/* QR Code */}
      <Card title="QR Code" subtitle="Share this prescription digitally">
        {prx.qrCodeUrl ? (
          <div className="flex items-center gap-6">
            <img src={prx.qrCodeUrl} alt="QR Code" className="w-40 h-40 rounded-lg border border-border" />
            <div>
              <p className="text-sm font-medium mb-1">Prescription QR Code</p>
              <p className="text-xs text-muted-foreground mb-4">Scan to view prescription details</p>
              <a href={prx.qrCodeUrl} download className="text-primary text-sm hover:underline">
                Download QR Code →
              </a>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-6">
            <div className="w-40 h-40 bg-muted rounded-lg flex items-center justify-center">
              <QrCode className="w-10 h-10 text-muted-foreground/40" />
            </div>
            <div>
              <p className="text-sm font-medium mb-1">No QR code generated yet</p>
              <p className="text-xs text-muted-foreground mb-4">Generate a scannable QR for this prescription</p>
              <Button
                size="sm"
                onClick={() => qrMutation.mutate()}
                loading={qrMutation.isPending}
                icon={<QrCode className="w-4 h-4" />}
                disabled={prx.status !== 'completed'}
              >
                Generate QR Code
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}

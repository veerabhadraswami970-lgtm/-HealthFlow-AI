import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { apiGet, apiPostForm, apiPost } from '@/lib/api'
import { Prescription, PaginatedResponse } from '@/types'
import { Card, Badge, Button } from '@/components/ui'
import { CardSkeleton, LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorState } from '@/components/ui/ErrorState'
import { formatDate, formatDateTime } from '@/lib/utils'
import {
  Upload,
  FileText,
  Image,
  CheckCircle,
  Clock,
  AlertCircle,
  QrCode,
  Eye,
  ArrowRight,
  Pill,
  Stethoscope,
  X,
  Loader2,
} from 'lucide-react'

export function PrescriptionsPage() {
  const queryClient = useQueryClient()

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['prescriptions', 'history'],
    queryFn: () => apiGet<PaginatedResponse<Prescription>>('/prescriptions/history'),
    staleTime: 2 * 60 * 1000,
  })

  const statusConfig: Record<string, { icon: React.ReactNode; class: string; label: string }> = {
    completed: { icon: <CheckCircle className="w-4 h-4" />, class: 'status-active', label: 'Completed' },
    processing: { icon: <Loader2 className="w-4 h-4 animate-spin" />, class: 'status-pending', label: 'Processing' },
    pending: { icon: <Clock className="w-4 h-4" />, class: 'status-info', label: 'Pending' },
    failed: { icon: <AlertCircle className="w-4 h-4" />, class: 'status-error', label: 'Failed' },
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            AI Prescription Intelligence
          </h1>
          <p className="text-muted-foreground mt-1">Upload, analyze, and manage your prescriptions with AI</p>
        </div>
        <Link to="/prescriptions/upload">
          <Button icon={<Upload className="w-4 h-4" />}>
            Upload Prescription
          </Button>
        </Link>
      </div>

      {/* Prescription History */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : error ? (
        <ErrorState onRetry={() => refetch()} message="Failed to load prescription history" />
      ) : !data?.items?.length ? (
        <Card>
          <div className="text-center py-16">
            <div className="w-20 h-20 rounded-2xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-10 h-10 text-blue-400" />
            </div>
            <h3 className="font-semibold text-lg mb-2">No prescriptions yet</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">
              Upload your first prescription to get AI-powered analysis, medicine detection, and a QR code.
            </p>
            <Link to="/prescriptions/upload">
              <Button icon={<Upload className="w-4 h-4" />}>
                Upload Your First Prescription
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.items.map((prx) => {
            const status = statusConfig[prx.status] || statusConfig.pending
            return (
              <Link
                key={prx.id}
                to={`/prescriptions/${prx.id}`}
                className="group bg-card border border-border rounded-2xl overflow-hidden card-hover shadow-card"
              >
                <div className="flex">
                  {/* Thumbnail */}
                  <div className="w-24 h-full bg-muted flex items-center justify-center flex-shrink-0">
                    {prx.imageUrl ? (
                      <img src={prx.imageUrl} alt="Prescription" className="w-full h-full object-cover" />
                    ) : (
                      <Image className="w-8 h-8 text-muted-foreground/40" />
                    )}
                  </div>

                  <div className="flex-1 p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-sm group-hover:text-primary transition-colors truncate pr-2">
                        {prx.diagnosis || `Prescription ${prx.id.slice(0, 8)}`}
                      </h3>
                      <span className={`flex-shrink-0 inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${status.class}`}>
                        {status.icon}
                        {status.label}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground mb-3">{formatDateTime(prx.createdAt)}</p>

                    {prx.medicines?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {prx.medicines.slice(0, 3).map((med, i) => (
                          <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-medium flex items-center gap-0.5">
                            <Pill className="w-2.5 h-2.5" />
                            {med.name}
                          </span>
                        ))}
                        {prx.medicines.length > 3 && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">
                            +{prx.medicines.length - 3} more
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-3">
                      {prx.qrCodeUrl && (
                        <span className="text-[10px] flex items-center gap-1 text-emerald-600">
                          <QrCode className="w-3 h-3" /> QR Ready
                        </span>
                      )}
                      <span className="text-[10px] flex items-center gap-1 text-muted-foreground ml-auto group-hover:text-primary transition-colors">
                        View details <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ── Upload Page ─────────────────────────────────────────────────
export function UploadPrescriptionPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [preview, setPreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)

  const uploadMutation = useMutation({
    mutationFn: async (f: File) => {
      const formData = new FormData()
      formData.append('file', f)
      return apiPostForm<{ prescriptionId: string; imageUrl: string; message: string }>(
        '/prescriptions/upload',
        formData
      )
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['prescriptions'] })
      navigate(`/prescriptions/${data.prescriptionId}`)
    },
  })

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const f = acceptedFiles[0]
      setFile(f)
      const reader = new FileReader()
      reader.onload = () => setPreview(reader.result as string)
      reader.readAsDataURL(f)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  })

  const handleUpload = () => {
    if (file) uploadMutation.mutate(file)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <Link to="/prescriptions" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        ← Back to Prescriptions
      </Link>

      <div>
        <h1 className="text-2xl font-black">Upload Prescription</h1>
        <p className="text-muted-foreground mt-1">
          Upload a clear image of your prescription. Our AI will extract medicines and generate a QR code.
        </p>
      </div>

      {/* Upload Steps */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {['Upload Image', 'AI OCR Analysis', 'Medicine Detection', 'Generate QR Code'].map((step, i) => (
          <div key={step} className="flex items-center gap-2 flex-shrink-0">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
              i === 0 ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
            }`}>
              {i + 1}
            </div>
            <span className="text-xs font-medium whitespace-nowrap">{step}</span>
            {i < 3 && <div className="w-8 h-px bg-border" />}
          </div>
        ))}
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
          isDragActive
            ? 'border-primary bg-primary/5'
            : preview
            ? 'border-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/20'
            : 'border-border hover:border-primary/50 hover:bg-accent/50'
        }`}
      >
        <input {...getInputProps()} />

        {preview ? (
          <div className="space-y-4">
            <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-lg shadow-md" />
            <div className="flex items-center justify-center gap-2 text-emerald-600">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm font-medium">{file?.name}</span>
            </div>
            <p className="text-xs text-muted-foreground">Click or drop a new image to replace</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center mx-auto">
              <Upload className="w-7 h-7 text-blue-500" />
            </div>
            <div>
              <p className="font-semibold text-sm mb-1">
                {isDragActive ? 'Drop your prescription here' : 'Drag & drop your prescription'}
              </p>
              <p className="text-xs text-muted-foreground">PNG, JPG, or WEBP up to 10MB</p>
            </div>
          </div>
        )}
      </div>

      {/* Upload Button */}
      {file && (
        <div className="flex gap-3">
          <Button
            onClick={handleUpload}
            loading={uploadMutation.isPending}
            className="flex-1"
            icon={<Upload className="w-4 h-4" />}
          >
            {uploadMutation.isPending ? 'Uploading & Analyzing...' : 'Upload & Analyze'}
          </Button>
          <Button
            variant="outline"
            onClick={() => { setFile(null); setPreview(null) }}
            icon={<X className="w-4 h-4" />}
          >
            Clear
          </Button>
        </div>
      )}

      {uploadMutation.isError && (
        <div className="p-4 bg-red-50 dark:bg-red-950 text-red-600 rounded-xl border border-red-200 dark:border-red-900 animate-fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <p className="text-sm font-medium">Upload failed</p>
          </div>
          <p className="text-xs mt-1">{(uploadMutation.error as Error)?.message || 'Please try again.'}</p>
        </div>
      )}
    </div>
  )
}



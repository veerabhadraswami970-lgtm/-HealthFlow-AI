import {
  createBrowserRouter,
  Navigate,
  Outlet,
} from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { NotFoundPage } from '@/components/ui/ErrorState'

// Auth pages
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'

// Dashboard
import { DashboardPage } from '@/pages/dashboard/DashboardPage'

// Government Schemes
import { SchemesPage } from '@/pages/schemes/SchemesPage'
import { SchemeDetailPage } from '@/pages/schemes/SchemeDetailPage'
import { EligibilityPage } from '@/pages/schemes/EligibilityPage'

// Prescriptions
import { PrescriptionsPage, UploadPrescriptionPage } from '@/pages/prescriptions/PrescriptionsPage'
import { PrescriptionDetailPage } from '@/pages/prescriptions/PrescriptionDetailPage'

// Medicines
import { MedicinesPage, MedicineDetailPage } from '@/pages/medicines/MedicinesPage'

// Hospitals & Blood Banks
import { HospitalsPage } from '@/pages/hospitals/HospitalsPage'

// Settings
import { SettingsPage } from '@/pages/settings/SettingsPage'

// Auth guard component
import { useAuthStore } from '@/store/authStore'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

function AuthGuard() {
  const { user, initialized, loading } = useAuthStore()

  if (!initialized || loading) {
    return <LoadingSpinner fullPage size="lg" text="Loading HealthFlow AI..." />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Layout />
}

function PublicGuard() {
  const { user, initialized } = useAuthStore()

  if (!initialized) {
    return <LoadingSpinner fullPage size="lg" text="Loading..." />
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },

  // Public auth routes
  {
    element: <PublicGuard />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
    ],
  },

  // Protected routes
  {
    element: <AuthGuard />,
    children: [
      // Dashboard
      { path: '/dashboard', element: <DashboardPage /> },

      // Government Schemes
      { path: '/schemes', element: <SchemesPage /> },
      { path: '/schemes/eligibility', element: <EligibilityPage /> },
      { path: '/schemes/:id', element: <SchemeDetailPage /> },

      // Prescriptions
      { path: '/prescriptions', element: <PrescriptionsPage /> },
      { path: '/prescriptions/upload', element: <UploadPrescriptionPage /> },
      { path: '/prescriptions/:id', element: <PrescriptionDetailPage /> },

      // Medicines
      { path: '/medicines', element: <MedicinesPage /> },
      { path: '/medicines/:id', element: <MedicineDetailPage /> },

      // Hospitals & Blood Banks
      { path: '/hospitals', element: <HospitalsPage /> },

      // Settings & Profile
      { path: '/settings', element: <SettingsPage /> },
      { path: '/profile', element: <SettingsPage /> },
    ],
  },

  // 404
  { path: '*', element: <NotFoundPage /> },
])

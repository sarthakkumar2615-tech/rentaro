import { Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from '@/store/auth'
import { Toaster } from '@/components/ui/sonner'

// Public pages
import HomePage from '@/pages/HomePage'
import PropertiesPage from '@/pages/PropertiesPage'
import PropertyDetailPage from '@/pages/PropertyDetailPage'
import BookingPage from '@/pages/BookingPage'
import BookingConfirmationPage from '@/pages/BookingConfirmationPage'

// Host pages
import HostLoginPage from '@/pages/host/HostLoginPage'
import HostRegisterPage from '@/pages/host/HostRegisterPage'
import HostDashboardPage from '@/pages/host/HostDashboardPage'
import HostAddPropertyPage from '@/pages/host/HostAddPropertyPage'
import HostEditPropertyPage from '@/pages/host/HostEditPropertyPage'
import HostBookingsPage from '@/pages/host/HostBookingsPage'

// Admin pages
import AdminLoginPage from '@/pages/admin/AdminLoginPage'
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage'
import AdminHostsPage from '@/pages/admin/AdminHostsPage'
import AdminGuestsPage from '@/pages/admin/AdminGuestsPage'
import AdminPropertiesPage from '@/pages/admin/AdminPropertiesPage'

// Guards
import ProtectedRoute from '@/components/ProtectedRoute'

export default function App() {
  const initialize = useAuthStore((s) => s.initialize)

  useEffect(() => {
    initialize()
  }, [initialize])

  return (
    <>
      <Routes>
        {/* Public */}
        <Route path="/" element={<HomePage />} />
        <Route path="/properties" element={<PropertiesPage />} />
        <Route path="/property/:id" element={<PropertyDetailPage />} />
        <Route path="/book/:id" element={<BookingPage />} />
        <Route path="/booking-confirmation/:id" element={<BookingConfirmationPage />} />

        {/* Host auth */}
        <Route path="/host/login" element={<HostLoginPage />} />
        <Route path="/host/register" element={<HostRegisterPage />} />

        {/* Host protected */}
        <Route
          path="/host/dashboard"
          element={
            <ProtectedRoute role="host">
              <HostDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/host/add-property"
          element={
            <ProtectedRoute role="host">
              <HostAddPropertyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/host/edit-property/:id"
          element={
            <ProtectedRoute role="host">
              <HostEditPropertyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/host/bookings"
          element={
            <ProtectedRoute role="host">
              <HostBookingsPage />
            </ProtectedRoute>
          }
        />

        {/* Admin auth */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Admin protected */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/hosts"
          element={
            <ProtectedRoute role="admin">
              <AdminHostsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/guests"
          element={
            <ProtectedRoute role="admin">
              <AdminGuestsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/properties"
          element={
            <ProtectedRoute role="admin">
              <AdminPropertiesPage />
            </ProtectedRoute>
          }
        />
      </Routes>
      <Toaster richColors position="top-right" />
    </>
  )
}

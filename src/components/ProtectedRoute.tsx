import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/auth'
import { Spinner } from '@/components/ui/spinner'

type Props = {
  children: React.ReactNode
  role: 'host' | 'admin'
}

export default function ProtectedRoute({ children, role }: Props) {
  const { user, loading, initialized } = useAuthStore()

  if (!initialized || loading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Spinner className="size-8 text-primary" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to={role === 'admin' ? '/admin/login' : '/host/login'} replace />
  }

  if (user.role !== role && user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

import React, { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export default function ProtectedRoute({
  children,
  requiredRole
}: {
  children: JSX.Element
  requiredRole?: 'admin' | 'user'
}) {
  const { isAuthenticated, user, loading } = useAuth()
  const [role, setRole] = useState<'admin' | 'user' | null>(null)
  const [roleLoading, setRoleLoading] = useState(false)

  useEffect(() => {
    let active = true
    const fetchRole = async () => {
      if (!requiredRole || !isAuthenticated || !user?.id) return
      if (!supabase) {
        setRole('user')
        return
      }

      setRoleLoading(true)
      try {
        const { data } = await supabase
          .from('user_profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle()

        if (!active) return
        setRole(data?.role === 'admin' ? 'admin' : 'user')
      } catch (err) {
        if (!active) return
        console.warn('Role fetch failed, defaulting to user', err)
        setRole('user')
      } finally {
        if (active) setRoleLoading(false)
      }
    }

    fetchRole()
    return () => {
      active = false
    }
  }, [requiredRole, isAuthenticated, user?.id])

  if (loading || roleLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-600">
        Memuat...
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  const resolvedRole = role || 'user'
  if (requiredRole && resolvedRole !== requiredRole) {
    return <Navigate to={resolvedRole === 'admin' ? '/dashboard-admin' : '/dashboard'} replace />
  }

  return children
}

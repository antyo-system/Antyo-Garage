import React from 'react'
import { Navigate } from 'react-router-dom'

export default function ProtectedRoute({
  children,
  requiredRole
}: {
  children: JSX.Element
  requiredRole?: 'admin' | 'user'
}) {
  // TODO: Will check auth and role here later
  // For now, just render children
  return children
}

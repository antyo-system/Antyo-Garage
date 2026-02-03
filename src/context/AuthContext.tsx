import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase as supabaseClient } from '../lib/supabase'

export interface AuthUser {
  id: string
  email: string
  role?: 'admin' | 'user'
  user_metadata?: {
    full_name?: string
    phone?: string
  }
}

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signInWithGoogle: () => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Helper to ensure supabase is initialized
function getSupabase() {
  if (!supabaseClient) {
    throw new Error('Supabase not initialized. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY')
  }
  return supabaseClient
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  // Check if user is logged in on mount
  useEffect(() => {
    const checkUser = async () => {
      try {
        if (!supabaseClient) {
          setLoading(false)
          return
        }

        const sb = getSupabase()
        const { data: { session } } = await sb.auth.getSession()
        const authUser = session?.user
        
        if (authUser) {
          setUser({
            id: authUser.id,
            email: authUser.email || '',
            user_metadata: authUser.user_metadata as any
          })
        }
      } catch (error) {
        console.error('Error checking auth:', error)
      } finally {
        setLoading(false)
      }
    }

    checkUser()

    // Listen for auth state changes
    if (supabaseClient) {
      const sb = getSupabase()
      const { data: { subscription } } = sb.auth.onAuthStateChange(
        async (_event, session) => {
          if (session?.user) {
            setUser({
              id: session.user.id,
              email: session.user.email || '',
              user_metadata: session.user.user_metadata as any
            })
          } else {
            setUser(null)
          }
        }
      )

      return () => {
        subscription?.unsubscribe()
      }
    }
  }, [])

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const sb = getSupabase()

      const { error } = await sb.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName
          }
        }
      })

      if (error) {
        return { error: error.message }
      }

      return { error: null }
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }

  const signIn = async (email: string, password: string) => {
    try {
      const sb = getSupabase()

      const { error } = await sb.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        return { error: error.message }
      }

      return { error: null }
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }

  const signInWithGoogle = async () => {
    try {
      const sb = getSupabase()

      // Determine redirect URL based on environment
      let redirectTo = window.location.origin + '/'
      
      // If in production (Vercel), use proper redirect
      if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
        // Production: use current origin
        redirectTo = window.location.origin + '/'
      } else {
        // Development: use localhost with current port
        redirectTo = `http://localhost:${window.location.port}/`
      }

      const { error } = await sb.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectTo
        }
      })

      if (error) {
        return { error: error.message }
      }

      return { error: null }
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }

  const signOut = async () => {
    try {
      if (supabaseClient) {
        await supabaseClient.auth.signOut()
        setUser(null)
      }
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signUp,
        signIn,
        signInWithGoogle,
        signOut,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

/**
 * Supabase Client Configuration
 * Setup: 
 * 1. Install: npm install @supabase/supabase-js
 * 2. Buat .env file dengan:
 *    VITE_SUPABASE_URL=your_supabase_url
 *    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
 */

import { createClient } from '@supabase/supabase-js'

// For Vite, import.meta.env is available at runtime
// We use type assertion for TypeScript compatibility
const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL as string
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY as string

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Missing Supabase environment variables. Services will use mock data.')
}

export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null


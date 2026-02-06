'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [loading, setLoading] = useState(true)
  const [showLayout, setShowLayout] = useState(false)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        
        console.log('Auth check:', { pathname, hasSession: !!session })
        
        // Jika di halaman login dan sudah punya session, redirect ke dashboard
        if (session && pathname === '/login') {
          console.log('Already logged in, redirecting to dashboard')
          router.push('/dashboard')
          return
        }
        
        // Jika tidak ada session dan bukan di halaman login, redirect ke login
        if (!session && pathname !== '/login') {
          console.log('No session, redirecting to login')
          router.push('/login')
          return
        }
        
        // Jika ada session atau di halaman login, tampilkan konten
        setShowLayout(true)
        setLoading(false)
      } catch (error) {
        console.error('Auth check error:', error)
        // Jika error, redirect ke login
        if (pathname !== '/login') {
          router.push('/login')
        } else {
          setShowLayout(true)
          setLoading(false)
        }
      }
    }
    
    checkAuth()
    
    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth state changed:', event, session ? 'has session' : 'no session')
        
        if (!session && event === 'SIGNED_OUT' && pathname !== '/login') {
          router.push('/login')
        }
      }
    )
    
    return () => subscription.unsubscribe()
  }, [router, pathname])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto"></div>
          <p className="mt-4 text-slate-500">Memeriksa autentikasi...</p>
        </div>
      </div>
    )
  }

  // Jika di halaman login, tampilkan tanpa layout
  if (pathname === '/login') {
    return <>{children}</>
  }

  // Untuk halaman lain, kita kembalikan children saja
  // Layout akan ditangani di masing-masing halaman
  return <>{children}</>
}
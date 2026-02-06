'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Inter } from 'next/font/google'
import './globals.css'

import QueryProvider from '@/providers/QueryProvider'
import { Toaster } from 'sonner'
import Sidebar from '@/components/layout/Sidebar'
import { supabase } from '@/lib/supabase'

const inter = Inter({ subsets: ['latin'] })

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()

  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState<any>(null)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)

  // Halaman bebas (landing + auth)
  const publicPages = ['/', '/login', '/register', '/forgot-password', '/reset-password', '/about', '/blog', '/career', '/partner']

  // Halaman wajib login
  const privatePages = ['/dashboard', '/anggota', '/buku', '/denda', '/kategori', '/peminjaman', '/pengaturan', '/pengembalian', '/log-aktivitas', '/kartu-anggota']

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setSession(session)

      // Belum login tapi masuk halaman private
      if (!session && privatePages.includes(pathname)) {
        router.push('/login')
        return
      }

      setLoading(false)
    }

    checkAuth()

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session)

        if (!session && privatePages.includes(pathname)) {
          router.push('/login')
        }
      })

    return () => subscription.unsubscribe()
  }, [pathname, router])

  // Loading screen
  if (loading) {
    return (
      <html lang="id">
        <body className={inter.className}>
          <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto"></div>
              <p className="mt-4 text-slate-500">Memuat...</p>
            </div>
          </div>
        </body>
      </html>
    )
  }

  // Halaman publik (home, login, register) → TANPA sidebar
  if (publicPages.includes(pathname)) {
    return (
      <html lang="id">
        <body className={inter.className}>
          <QueryProvider>
            {children}
            <Toaster position="top-right" />
          </QueryProvider>
        </body>
      </html>
    )
  }

  // Halaman private (dashboard) → PAKE sidebar
  return (
    <html lang="id">
      <body className={inter.className}>
        <QueryProvider>
          <div className="min-h-screen bg-slate-50 flex">
            <Sidebar
              isCollapsed={isSidebarCollapsed}
              onToggleCollapse={() =>
                setIsSidebarCollapsed(!isSidebarCollapsed)
              }
            />

            <main
              className={`
                flex-1 min-h-screen transition-all duration-300 ease-in-out
                ${isSidebarCollapsed ? 'ml-20' : 'ml-64'}
              `}
            >
              <div className="p-4 sm:p-6 lg:p-8">
                {children}
              </div>
            </main>
          </div>

          <Toaster position="top-right" />
        </QueryProvider>
      </body>
    </html>
  )
}

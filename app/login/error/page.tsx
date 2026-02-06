'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { AlertCircle } from 'lucide-react'

export default function LoginErrorPage() {
  const searchParams = useSearchParams()
  const error = searchParams.get('error')
  const errorDescription = searchParams.get('error_description')

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-lg p-8 space-y-6">
          <div className="text-center space-y-2">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
            <h1 className="text-2xl font-bold text-slate-900">Error Authentication</h1>
          </div>

          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800 font-medium">{error || 'Unknown error'}</p>
              {errorDescription && (
                <p className="text-red-600 text-sm mt-2">{errorDescription}</p>
              )}
            </div>

            <p className="text-slate-600 text-sm">
              Terjadi kesalahan saat proses autentikasi. Coba lagi atau hubungi admin.
            </p>

            <div className="space-y-3 pt-4">
              <Link href="/login" className="block">
                <Button className="w-full">Kembali ke Login</Button>
              </Link>
              <Link href="/register" className="block">
                <Button variant="outline" className="w-full">Daftar Akun Baru</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
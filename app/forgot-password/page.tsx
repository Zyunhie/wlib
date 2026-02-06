'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Mail, Library, ArrowLeft } from 'lucide-react'

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email.trim()) {
      toast.error('Email harus diisi')
      return
    }
    
    setLoading(true)
    
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${window.location.origin}/reset-password`,
      })

      if (error) {
        console.error('Reset password error:', error)
        
        if (error.message.includes('user not found')) {
          toast.error('Email tidak ditemukan')
        } else {
          toast.error('Gagal mengirim email reset: ' + error.message)
        }
        return
      }

      setSent(true)
      toast.success('Email reset password telah dikirim!', {
        description: 'Cek inbox atau spam folder Anda.',
      })
    } catch (error: any) {
      console.error('Reset password exception:', error)
      toast.error('Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4">
      <div className="w-full max-w-md">
        {/* Card Container */}
        <div className="bg-white rounded-2xl shadow-xl p-8 space-y-8 border border-slate-200">
          
          {/* Logo & Header */}
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg">
                <Library className="w-10 h-10 text-white" />
              </div>
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-slate-900">
                {sent ? 'Cek Email Anda' : 'Lupa Password'}
              </h1>
              <p className="text-slate-600">
                {sent 
                  ? 'Kami telah mengirim instruksi reset password ke email Anda.' 
                  : 'Masukkan email untuk mengatur ulang password Anda.'
                }
              </p>
            </div>
          </div>

          {!sent ? (
            <>
              {/* Reset Form */}
              <form onSubmit={handleResetPassword} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-slate-700 font-medium">
                      Email Terdaftar
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="nama@email.com"
                        className="h-12 pl-10"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        autoComplete="email"
                        disabled={loading}
                      />
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-medium text-base shadow-md hover:shadow-lg transition-shadow"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Mengirim...
                    </>
                  ) : (
                    'Kirim Instruksi Reset'
                  )}
                </Button>
              </form>

              {/* Back to Login */}
              <div className="text-center pt-4">
                <Link
                  href="/login"
                  className="inline-flex items-center text-sm text-amber-600 hover:text-amber-700 font-medium"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Kembali ke halaman login
                </Link>
              </div>
            </>
          ) : (
            <>
              {/* Success Message */}
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
                  <Mail className="w-8 h-8 text-emerald-600" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-slate-900">
                    Email Terkirim!
                  </h3>
                  <p className="text-sm text-slate-600">
                    Kami telah mengirim link reset password ke:
                    <br />
                    <span className="font-medium">{email}</span>
                  </p>
                  <p className="text-xs text-slate-500">
                    Jika tidak muncul di inbox, cek folder spam.
                  </p>
                </div>

                <div className="space-y-3 pt-4">
                  <Button
                    onClick={() => {
                      setSent(false)
                      setEmail('')
                    }}
                    variant="outline"
                    className="w-full"
                  >
                    Kirim Ulang Email
                  </Button>
                  
                  <Link href="/login">
                    <Button
                      variant="ghost"
                      className="w-full"
                    >
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Kembali ke Login
                    </Button>
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
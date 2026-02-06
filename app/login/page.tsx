'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Eye, EyeOff, Mail, Lock, Library } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault()
  
  if (!email || !password) {
    toast.error('Email dan password harus diisi')
    return
  }
  
  setLoading(true)
  
  try {
    console.log('🔍 Login attempt:', email)
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.toLowerCase(),
      password: password,
    })

    if (error) {
      console.error('❌ Login error:', error)
      if (error.message.includes('Invalid login credentials')) {
        toast.error('Email atau password salah')
      } else {
        toast.error('Login gagal: ' + error.message)
      }
      return
    }

    console.log('✅ Login success:', data.user?.email)
    
    // PAKAI INI SAJA: Hard redirect dengan window.location
    toast.success('Login berhasil!')
    
    // Tunggu 1 detik biar toast keliatan
    setTimeout(() => {
      window.location.href = '/dashboard'
    }, 1000)
    
  } catch (error: any) {
    console.error('🔥 Login exception:', error)
    toast.error('Error: ' + error.message)
  } finally {
    setLoading(false)
  }
}

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-6">
          
          {/* Header */}
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-xl bg-amber-500 flex items-center justify-center mx-auto">
              <Library className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Login</h1>
            <p className="text-gray-600 text-sm">
              Masuk ke sistem perpustakaan
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email */}
            <div>
              <Label className="text-gray-700">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <Input
                  type="email"
                  placeholder="nama@email.com"
                  className="pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between items-center">
                <Label className="text-gray-700">Password</Label>
                <Link href="/forgot-password" className="text-sm text-amber-600">
                  Lupa password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password Anda"
                  className="pl-10 pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-3"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full bg-amber-500 hover:bg-amber-600"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="animate-spin mr-2">⟳</span>
                  Memproses...
                </>
              ) : 'Masuk'}
            </Button>
          </form>

          {/* Link ke Register */}
          <div className="text-center pt-4 border-t">
            <p className="text-sm text-gray-600">
              Belum punya akun?{' '}
              <Link href="/register" className="text-amber-600 font-medium">
                Daftar di sini
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
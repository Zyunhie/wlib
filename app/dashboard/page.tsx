'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { format, parseISO, differenceInDays } from 'date-fns'
import { id } from 'date-fns/locale'
import {
  LayoutDashboard,
  Users,
  BookOpen,
  HandHeart,
  RotateCcw,
  Coins,
  ArrowRight,
  AlertCircle,
  Clock,
  PlusCircle,
} from 'lucide-react'

import { supabase } from '@/lib/supabase'
import PageHeader from '@/components/shared/PageHeader'
import StatsCard from '@/components/shared/StatsCard'
import StatusBadge from '@/components/shared/StatusBadge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface PeminjamanItem {
  id: string
  kode_pinjam: string
  anggota_nama: string
  tanggal_pinjam: string
  tanggal_jatuh_tempo: string
  status: 'dipinjam' | 'dikembalikan' | 'terlambat'
}

export default function DashboardPage() {
  const router = useRouter()
  const [summary, setSummary] = useState({
    totalAnggota: 0,
    totalBuku: 0,
    peminjamanAktif: 0,
    totalDenda: 0
  })
  const [recentPeminjaman, setRecentPeminjaman] = useState<PeminjamanItem[]>([])
  const [overduePeminjaman, setOverduePeminjaman] = useState<PeminjamanItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setError(null)

        // 1. Hitung total anggota aktif
        const { count: anggotaCount, error: anggotaError } = await supabase
          .from('anggota')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'aktif')

        if (anggotaError) throw anggotaError

        // 2. Hitung total buku
        const { count: bukuCount, error: bukuError } = await supabase
          .from('buku')
          .select('*', { count: 'exact', head: true })

        if (bukuError) throw bukuError

        // 3. Hitung peminjaman aktif
        const { count: peminjamanCount, error: peminjamanError } = await supabase
          .from('peminjaman')
          .select('*', { count: 'exact', head: true })
          .in('status', ['dipinjam', 'terlambat'])

        if (peminjamanError) throw peminjamanError

        // 4. Hitung total denda belum dibayar
        const { data: dendaData, error: dendaError } = await supabase
          .from('denda')
          .select('jumlah')
          .eq('status', 'belum_dibayar')

        if (dendaError) throw dendaError

        const totalDenda = dendaData?.reduce((sum, item) => 
          sum + (item.jumlah || 0), 0
        ) || 0

        // 5. Ambil 5 peminjaman terbaru
        const { data: recentData, error: recentError } = await supabase
          .from('peminjaman')
          .select('id, kode_pinjam, anggota_nama, tanggal_pinjam, tanggal_jatuh_tempo, status')
          .order('created_at', { ascending: false })
          .limit(5)

        if (recentError) throw recentError

        // 6. Ambil peminjaman terlambat
        const { data: overdueData, error: overdueError } = await supabase
          .from('peminjaman')
          .select('id, kode_pinjam, anggota_nama, tanggal_pinjam, tanggal_jatuh_tempo, status')
          .eq('status', 'terlambat')
          .order('tanggal_jatuh_tempo', { ascending: true })
          .limit(5)

        if (overdueError) throw overdueError

        setSummary({
          totalAnggota: anggotaCount || 0,
          totalBuku: bukuCount || 0,
          peminjamanAktif: peminjamanCount || 0,
          totalDenda
        })

        setRecentPeminjaman(recentData || [])
        setOverduePeminjaman(overdueData || [])

      } catch (err) {
        console.error('Error loading dashboard:', err)
        setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memuat data')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  // Fungsi untuk menghitung hari keterlambatan
  const calculateOverdueDays = (dueDate: string) => {
    const today = new Date()
    const due = new Date(dueDate)
    return Math.max(0, differenceInDays(today, due))
  }

  // Fungsi shortcut untuk Aksi Cepat
  const handleQuickAction = (page: string) => {
    // Router akan navigasi ke halaman dengan query parameter
    router.push(`/${page.toLowerCase()}?action=new`)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto"></div>
          <p className="mt-4 text-slate-500">Memuat dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Dashboard"
          description="Selamat datang di WLIB - Sistem Perpustakaan Digital"
          icon={LayoutDashboard}
        />
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600">Error memuat dashboard</p>
          <p className="text-sm text-red-500 mt-2">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Selamat datang di WLIB - Sistem Perpustakaan Digital"
        icon={LayoutDashboard}
      />

      {/* Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard 
          title="Total Anggota Aktif" 
          value={summary.totalAnggota} 
          icon={Users} 
          color="blue" 
        />
        <StatsCard 
          title="Total Koleksi Buku" 
          value={summary.totalBuku} 
          icon={BookOpen} 
          color="amber" 
        />
        <StatsCard 
          title="Peminjaman Aktif" 
          value={summary.peminjamanAktif} 
          icon={HandHeart} 
          color="purple" 
        />
        <StatsCard
          title="Total Denda"
          value={`Rp ${summary.totalDenda.toLocaleString('id-ID')}`}
          icon={Coins}
          color="red"
        />
      </div>

      {/* Peminjaman */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Peminjaman Terbaru */}
        <Card className="border-slate-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-500" />
              Peminjaman Terbaru
            </CardTitle>
            <Link href="/peminjaman">
              <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                Lihat Semua <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>

          <CardContent>
            <div className="space-y-3">
              {recentPeminjaman.length > 0 ? (
                recentPeminjaman.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center font-semibold text-sm">
                        {p.anggota_nama?.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800 line-clamp-1">{p.anggota_nama}</p>
                        <p className="text-xs text-slate-500">{p.kode_pinjam}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={p.status} />
                      <p className="text-xs text-slate-500 mt-1">
                        {p.tanggal_pinjam &&
                          format(parseISO(p.tanggal_pinjam), 'dd MMM yyyy', { locale: id })}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-slate-400">Belum ada data peminjaman</p>
                  <Button 
                    variant="link" 
                    className="text-blue-600 mt-2"
                    onClick={() => handleQuickAction('peminjaman')}
                  >
                    <PlusCircle className="w-4 h-4 mr-1" />
                    Buat peminjaman baru
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Peminjaman Terlambat */}
        <Card className="border-slate-100 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-semibold text-slate-800">
              <AlertCircle className="w-5 h-5 text-red-500" />
              Peminjaman Terlambat
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="space-y-3">
              {overduePeminjaman.length > 0 ? (
                overduePeminjaman.map((p) => {
                  const overdueDays = calculateOverdueDays(p.tanggal_jatuh_tempo)
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-red-50 border border-red-100 hover:bg-red-100 transition"
                    >
                      <div>
                        <p className="font-medium text-slate-800 line-clamp-1">{p.anggota_nama}</p>
                        <p className="text-xs text-slate-500">{p.kode_pinjam}</p>
                        <p className="text-xs text-red-500 mt-1">
                          Jatuh tempo: {format(parseISO(p.tanggal_jatuh_tempo), 'dd MMM yyyy', { locale: id })}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-red-600 font-semibold text-lg">
                          {overdueDays} hari
                        </span>
                        <p className="text-xs text-red-500">terlambat</p>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="text-center py-8">
                  <p className="text-slate-400">Tidak ada peminjaman terlambat</p>
                  <p className="text-sm text-slate-500 mt-1">Semua peminjaman sesuai jadwal</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Aksi Cepat - SHORTCUT BUTTONS */}
      <Card className="border-slate-100 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-amber-500" />
            Aksi Cepat
          </CardTitle>
          <p className="text-sm text-slate-500 font-normal mt-1">
            Shortcut untuk membuat data baru dengan cepat
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {/* Peminjaman Baru */}
            <Button 
              variant="outline" 
              className="w-full py-4 flex flex-col gap-2 hover:bg-amber-50 hover:border-amber-300 hover:text-amber-700 transition h-auto group"
              onClick={() => handleQuickAction('peminjaman')}
            >
              <HandHeart className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-medium">Peminjaman Baru</span>
              <span className="text-xs text-slate-500">Buat transaksi baru</span>
            </Button>

            {/* Pengembalian */}
            <Button 
              variant="outline" 
              className="w-full py-4 flex flex-col gap-2 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 transition h-auto group"
              onClick={() => handleQuickAction('pengembalian')}
            >
              <RotateCcw className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-medium">Pengembalian</span>
              <span className="text-xs text-slate-500">Kembalikan buku</span>
            </Button>

            {/* Tambah Anggota */}
            <Button 
              variant="outline" 
              className="w-full py-4 flex flex-col gap-2 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition h-auto group"
              onClick={() => handleQuickAction('anggota')}
            >
              <Users className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-medium">Tambah Anggota</span>
              <span className="text-xs text-slate-500">Daftar anggota baru</span>
            </Button>

            {/* Tambah Buku */}
            <Button 
              variant="outline" 
              className="w-full py-4 flex flex-col gap-2 hover:bg-purple-50 hover:border-purple-300 hover:text-purple-700 transition h-auto group"
              onClick={() => handleQuickAction('buku')}
            >
              <BookOpen className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-medium">Tambah Buku</span>
              <span className="text-xs text-slate-500">Tambah koleksi baru</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
'use client'

import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'

import PageHeader from '@/components/shared/PageHeader'
import DataTable, { Column } from '@/components/shared/DataTable'
import StatusBadge from '@/components/shared/StatusBadge'
import {
  Users,
  Plus,
  Pencil,
  Trash2,
  IdCard,
  Download,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'

/* ================= TYPES ================= */
type Anggota = {
  id: string  // UUID, bukan number!
  created_at: string
  nis_nip: string
  nama: string
  kelas_jabatan?: string
  jenis: 'siswa' | 'guru'
  status: 'aktif' | 'nonaktif'
  foto_url?: string
  alamat?: string
  telepon?: string
}

export default function AnggotaPage() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [editing, setEditing] = useState<Anggota | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  /* 🔍 SEARCH STATE */
  const [search, setSearch] = useState('')

  const [form, setForm] = useState<Omit<Anggota, 'id' | 'created_at'>>({
    nis_nip: '',
    nama: '',
    kelas_jabatan: '',
    jenis: 'siswa',
    status: 'aktif',
    alamat: '',
    telepon: '',
  })

  /* ================= AUTO-OPEN MODAL ================= */
  useEffect(() => {
    // Cek jika ada query parameter ?action=new
    const action = searchParams.get('action')
    if (action === 'new') {
      openDialog()
      
      // Bersihkan query parameter dari URL
      const newUrl = window.location.pathname
      window.history.replaceState({}, '', newUrl)
    }
  }, [searchParams])

  /* ================= FETCH ================= */
  const { data = [], isLoading } = useQuery({
    queryKey: ['anggota'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('anggota')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) throw error
      return data as Anggota[]
    },
  })

  /* 🔍 FILTER DATA (MATCH EKSPEKTASI) */
  const filteredData = data.filter(a =>
    a.nama?.toLowerCase().includes(search.toLowerCase()) ||
    a.nis_nip?.toLowerCase().includes(search.toLowerCase()) ||
    a.telepon?.toLowerCase().includes(search.toLowerCase())
  )

  /* ================= MUTATIONS ================= */
  const createMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('anggota').insert([form])
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Anggota berhasil ditambahkan')
      queryClient.invalidateQueries({ queryKey: ['anggota'] })
      closeDialog()
    },
    onError: (error) => {
      toast.error(`Gagal menambahkan anggota: ${error.message}`)
    }
  })

  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!editing) return
      const { error } = await supabase
        .from('anggota')
        .update(form)
        .eq('id', editing.id)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Anggota berhasil diperbarui')
      queryClient.invalidateQueries({ queryKey: ['anggota'] })
      closeDialog()
    },
    onError: (error) => {
      toast.error(`Gagal mengupdate anggota: ${error.message}`)
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!deleteId) return
      const { error } = await supabase
        .from('anggota')
        .delete()
        .eq('id', deleteId)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Anggota berhasil dihapus')
      queryClient.invalidateQueries({ queryKey: ['anggota'] })
      setIsDeleteOpen(false)
    },
    onError: (error) => {
      toast.error(`Gagal menghapus anggota: ${error.message}`)
    }
  })

  /* ================= HELPERS ================= */
  const openDialog = (data?: Anggota) => {
    if (data) {
      setEditing(data)
      setForm({
        nis_nip: data.nis_nip,
        nama: data.nama,
        kelas_jabatan: data.kelas_jabatan || '',
        jenis: data.jenis,
        status: data.status,
        alamat: data.alamat || '',
        telepon: data.telepon || '',
      })
    } else {
      setEditing(null)
      setForm({
        nis_nip: '',
        nama: '',
        kelas_jabatan: '',
        jenis: 'siswa',
        status: 'aktif',
        alamat: '',
        telepon: '',
      })
    }
    setIsDialogOpen(true)
  }

  const closeDialog = () => {
    setIsDialogOpen(false)
    setEditing(null)
  }

  const submitForm = (e: React.FormEvent) => {
    e.preventDefault()
    editing ? updateMutation.mutate() : createMutation.mutate()
  }

  const exportCSV = () => {
    if (filteredData.length === 0) {
      toast.warning('Tidak ada data untuk diexport')
      return
    }

    const headers = ['NIS/NIP', 'Nama', 'Kelas/Jabatan', 'Jenis', 'Status', 'Telepon', 'Alamat']
    const rows = filteredData.map(a => [
      a.nis_nip,
      a.nama,
      a.kelas_jabatan || '',
      a.jenis,
      a.status,
      a.telepon || '',
      a.alamat || '',
    ])

    const csv = [headers, ...rows].map(r => 
      r.map(cell => `"${cell.toString().replace(/"/g, '""')}"`).join(',')
    ).join('\n')
    
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `data_anggota_${new Date().toISOString().split('T')[0]}.csv`
    link.click()
    toast.success('Data anggota berhasil diexport')
  }

  /* ================= TABLE ================= */
  const columns: Column<Anggota>[] = [
    { 
      header: 'NIS/NIP', 
      cell: r => (
        <div>
          <p className="font-medium">{r.nis_nip}</p>
        </div>
      )
    },
    {
      header: 'Nama',
      cell: r => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center font-semibold text-sm">
            {r.nama?.charAt(0) || '?'}
          </div>
          <div>
            <span className="font-medium">{r.nama}</span>
          </div>
        </div>
      ),
    },
    { 
      header: 'Kelas/Jabatan', 
      cell: r => r.kelas_jabatan ? (
        <Badge variant="outline" className="text-slate-600">
          {r.kelas_jabatan}
        </Badge>
      ) : (
        <span className="text-slate-400 text-sm">-</span>
      )
    },
    { 
      header: 'Jenis', 
      cell: r => (
        <Badge className={
          r.jenis === 'siswa' 
            ? 'bg-blue-100 text-blue-700 hover:bg-blue-100' 
            : 'bg-amber-100 text-amber-700 hover:bg-amber-100'
        }>
          {r.jenis}
        </Badge>
      )
    },
    { 
      header: 'Status', 
      cell: r => (
        <Badge className={
          r.status === 'aktif' 
            ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' 
            : 'bg-red-100 text-red-700 hover:bg-red-100'
        }>
          {r.status}
        </Badge>
      )
    },
    {
      header: 'Aksi',
      cell: r => (
        <div className="flex gap-1">
          <Button 
            size="icon" 
            variant="ghost" 
            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            onClick={() => router.push(`/kartu-anggota?id=${r.id}`)}
          >
            <IdCard className="w-4 h-4" />
          </Button>
          <Button 
            size="icon" 
            variant="ghost" 
            className="h-8 w-8 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
            onClick={() => openDialog(r)}
          >
            <Pencil className="w-4 h-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={() => {
              setDeleteId(r.id)
              setIsDeleteOpen(true)
            }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Data Anggota"
        description="Kelola data anggota perpustakaan"
        icon={Users}
      >
        <Button 
          variant="outline" 
          onClick={exportCSV} 
          className="hidden sm:flex"
          disabled={filteredData.length === 0}
        >
          <Download className="w-4 h-4 mr-2" /> Export
        </Button>
        <Button
          onClick={() => openDialog()}
          className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
        >
          <Plus className="w-4 h-4 mr-2" /> Tambah Anggota
        </Button>
      </PageHeader>

      <DataTable
        columns={columns}
        data={filteredData}
        isLoading={isLoading}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama, NIS/NIP, atau telepon..."
        emptyMessage="Belum ada data anggota"
      />

      {/* MODAL FORM */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <div className="relative">
            <DialogHeader>
              <DialogTitle className="text-lg">
                {editing ? 'Edit Anggota' : 'Tambah Anggota Baru'}
              </DialogTitle>
              {editing && (
                <DialogDescription>
                  ID: {editing.id.substring(0, 8)}...
                </DialogDescription>
              )}
            </DialogHeader>
            
            <Button
              size="icon"
              variant="ghost"
              className="absolute right-2 top-2 h-8 w-8"
              onClick={closeDialog}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <form onSubmit={submitForm} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nis_nip">NIS / NIP <span className="text-red-500">*</span></Label>
                <Input
                  id="nis_nip"
                  value={form.nis_nip}
                  onChange={e => setForm({ ...form, nis_nip: e.target.value })}
                  placeholder="Contoh: 12345678"
                  required
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="jenis">Jenis <span className="text-red-500">*</span></Label>
                <Select
                  value={form.jenis}
                  onValueChange={v =>
                    setForm({ ...form, jenis: v as 'siswa' | 'guru' })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Pilih jenis" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="siswa">Siswa</SelectItem>
                    <SelectItem value="guru">Guru/Staf</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nama">Nama Lengkap <span className="text-red-500">*</span></Label>
              <Input
                id="nama"
                value={form.nama}
                onChange={e => setForm({ ...form, nama: e.target.value })}
                placeholder="Nama lengkap anggota"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="kelas_jabatan">
                  {form.jenis === 'siswa' ? 'Kelas' : 'Jabatan'}
                </Label>
                <Input
                  id="kelas_jabatan"
                  value={form.kelas_jabatan}
                  onChange={e => setForm({ ...form, kelas_jabatan: e.target.value })}
                  placeholder={form.jenis === 'siswa' ? 'Contoh: XII IPA 1' : 'Contoh: Guru Matematika'}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status <span className="text-red-500">*</span></Label>
                <Select
                  value={form.status}
                  onValueChange={v => setForm({ ...form, status: v as 'aktif' | 'nonaktif' })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Pilih status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="aktif">Aktif</SelectItem>
                    <SelectItem value="nonaktif">Nonaktif</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="telepon">Nomor Telepon</Label>
              <Input
                id="telepon"
                value={form.telepon}
                onChange={e => setForm({ ...form, telepon: e.target.value })}
                placeholder="Contoh: 081234567890"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="alamat">Alamat</Label>
              <Textarea
                id="alamat"
                rows={3}
                value={form.alamat}
                onChange={e => setForm({ ...form, alamat: e.target.value })}
                placeholder="Alamat lengkap anggota"
                className="resize-none"
              />
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={closeDialog}>
                Batal
              </Button>
              <Button 
                type="submit" 
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    {editing ? 'Menyimpan...' : 'Menambahkan...'}
                  </>
                ) : (
                  editing ? 'Simpan Perubahan' : 'Tambah Anggota'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRMATION */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Anggota?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. Data anggota akan dihapus permanen dari sistem.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate()}
              className="bg-red-600 hover:bg-red-700"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Menghapus...
                </>
              ) : (
                'Hapus Permanen'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
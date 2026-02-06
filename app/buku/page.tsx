"use client"

import React, { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import PageHeader from '@/components/shared/PageHeader'
import DataTable, { Column } from '@/components/shared/DataTable'
import { BookOpen, Plus, Pencil, Trash2, Download, Tag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase' // 🔥 IMPORT SUPA

/* ================= TYPES ================= */

type Buku = {
  id: string
  kode_buku: string
  judul: string
  penulis: string
  penerbit?: string | null
  tahun_terbit?: number | null
  kategori_id?: string | null
  stok?: number | null
  stok_tersedia?: number | null
  lokasi_rak?: string | null
  isbn?: string | null
  deskripsi?: string | null
  created_at?: string
}

type Kategori = {
  id: string
  nama_kategori: string
  deskripsi?: string | null
  warna?: string | null
}

type BukuForm = {
  kode_buku: string
  judul: string
  penulis: string
  penerbit: string
  tahun_terbit: string
  kategori_id: string
  stok: number | string
  lokasi_rak: string
  isbn: string
  deskripsi: string
}

/* ================= COMPONENT ================= */

export default function Buku() {
  const queryClient = useQueryClient()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [editingData, setEditingData] = useState<Buku | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const [formData, setFormData] = useState<BukuForm>({
  kode_buku: '',
  judul: '',
  penulis: '',
  penerbit: '',
  tahun_terbit: '',
  kategori_id: '',  // Empty string bukan null
  stok: 0,
  lokasi_rak: '',
  isbn: '',
  deskripsi: ''
})

  /* ================= REAL FETCH DARI DATABASE ================= */

  // 🔥 FETCH BUKU DARI SUPABASE
  const { data: buku = [], isLoading } = useQuery<Buku[]>({
    queryKey: ['buku'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('buku')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) {
        toast.error('Gagal memuat data buku')
        throw error
      }
      
      return data || []
    }
  })

  // 🔥 FETCH KATEGORI DARI SUPABASE
  const { data: kategori = [] } = useQuery<Kategori[]>({
    queryKey: ['kategori'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('kategori')
        .select('id, nama_kategori, deskripsi, warna')
        .order('nama_kategori', { ascending: true })
      
      if (error) {
        console.error('Error fetching kategori:', error)
        return []
      }
      
      return data || []
    }
  })

  /* ================= REAL MUTATIONS DARI DATABASE ================= */
  const createMutation = useMutation({
    mutationFn: async (data: Partial<Buku>) => {
      // 🔥 CREATE BUKU DI SUPABASE
      const { error } = await supabase
        .from('buku')
        .insert([{
          kode_buku: data.kode_buku,
          judul: data.judul,
          penulis: data.penulis,
          penerbit: data.penerbit || null,
          tahun_terbit: data.tahun_terbit || null,
          kategori_id: data.kategori_id || null,
          stok: data.stok || 0,
          stok_tersedia: data.stok_tersedia || (data.stok || 0),
          lokasi_rak: data.lokasi_rak || null,
          isbn: data.isbn || null,
          deskripsi: data.deskripsi || null
        }])
      
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buku'] })
      toast.success('Buku berhasil ditambahkan')
      handleCloseDialog()
    },
    onError: (error) => {
      toast.error('Gagal menambahkan buku')
      console.error('Create error:', error)
    }
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Buku> }) => {
      // 🔥 UPDATE BUKU DI SUPABASE
      const { error } = await supabase
        .from('buku')
        .update({
          kode_buku: data.kode_buku,
          judul: data.judul,
          penulis: data.penulis,
          penerbit: data.penerbit || null,
          tahun_terbit: data.tahun_terbit || null,
          kategori_id: data.kategori_id || null,
          stok: data.stok || 0,
          lokasi_rak: data.lokasi_rak || null,
          isbn: data.isbn || null,
          deskripsi: data.deskripsi || null,
          // Jangan ubah stok_tersedia dari sini, nanti handle di pengembalian
        })
        .eq('id', id)
      
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buku'] })
      toast.success('Buku berhasil diperbarui')
      handleCloseDialog()
    },
    onError: (error) => {
      toast.error('Gagal memperbarui buku')
      console.error('Update error:', error)
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      // 🔥 DELETE BUKU DI SUPABASE
      const { error } = await supabase
        .from('buku')
        .delete()
        .eq('id', id)
      
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buku'] })
      toast.success('Buku berhasil dihapus')
      setIsDeleteOpen(false)
    },
    onError: (error) => {
      toast.error('Gagal menghapus buku')
      console.error('Delete error:', error)
    }
  })

  /* ================= EFFECT ================= */

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('action') === 'new') setIsDialogOpen(true)
  }, [])

  /* ================= HELPERS ================= */

  const handleOpenDialog = (data?: Buku) => {
  if (data) {
    setEditingData(data)
    setFormData({
      kode_buku: data.kode_buku ?? '',
      judul: data.judul ?? '',
      penulis: data.penulis ?? '',
      penerbit: data.penerbit ?? '',
      tahun_terbit: data.tahun_terbit?.toString() ?? '',
      kategori_id: data.kategori_id ?? '',  // Empty string jika null
      stok: data.stok ?? 0,
      lokasi_rak: data.lokasi_rak ?? '',
      isbn: data.isbn ?? '',
      deskripsi: data.deskripsi ?? ''
    })
  } else {
    setEditingData(null)
    setFormData({
      kode_buku: '',
      judul: '',
      penulis: '',
      penerbit: '',
      tahun_terbit: '',
      kategori_id: '',  // Empty string default
      stok: 0,
      lokasi_rak: '',
      isbn: '',
      deskripsi: ''
    })
  }
  setIsDialogOpen(true)
}

  const handleCloseDialog = () => { 
    setIsDialogOpen(false); 
    setEditingData(null) 
  }

  const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault()
  const payload: Partial<Buku> = {
    kode_buku: formData.kode_buku,
    judul: formData.judul,
    penulis: formData.penulis,
    penerbit: formData.penerbit || null,
    tahun_terbit: formData.tahun_terbit ? parseInt(formData.tahun_terbit) : null,
    kategori_id: formData.kategori_id || null,  // Convert empty string to null
    stok: Number(formData.stok) || 0,
    stok_tersedia: editingData ? editingData.stok_tersedia ?? Number(formData.stok) : Number(formData.stok),
    lokasi_rak: formData.lokasi_rak || null,
    isbn: formData.isbn || null,
    deskripsi: formData.deskripsi || null
  }

    if (editingData) {
      updateMutation.mutate({ id: editingData.id, data: payload })
    } else {
      createMutation.mutate(payload)
    }
  }

  const downloadCSV = () => {
    const headers = ['Kode', 'Judul', 'Penulis', 'Penerbit', 'Tahun', 'Stok', 'Tersedia', 'Rak', 'Kategori']
    const rows = buku.map(b => [
      b.kode_buku,
      b.judul,
      b.penulis,
      b.penerbit || '',
      b.tahun_terbit || '',
      b.stok || 0,
      b.stok_tersedia || 0,
      b.lokasi_rak || '',
      getKategoriNama(b.kategori_id)
    ])
    const csvContent = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `laporan_buku_${new Date().toISOString().split('T')[0]}.csv`
    link.click()
    toast.success('Laporan berhasil diunduh')
  }

  const getKategoriNama = (id?: string | null) => 
    kategori.find(k => k.id === id)?.nama_kategori ?? '-'

  const filteredData = buku.filter(b =>
    b.judul?.toLowerCase().includes(search.toLowerCase()) ||
    b.kode_buku?.toLowerCase().includes(search.toLowerCase()) ||
    b.penulis?.toLowerCase().includes(search.toLowerCase())
  )

  /* ================= TABLE ================= */

  const columns: Column<Buku>[] = [
    { 
      header: 'Kode', 
      cell: (row: Buku) => (
        <span className="font-mono text-sm bg-slate-100 px-2 py-1 rounded">
          {row.kode_buku}
        </span>
      ) 
    },
    { 
      header: 'Judul Buku', 
      cell: (row: Buku) => (
        <div>
          <p className="font-medium text-slate-800">{row.judul}</p>
          <p className="text-sm text-slate-500">{row.penulis}</p>
        </div>
      ) 
    },
    { 
      header: 'Kategori', 
      cell: (row: Buku) => {
        const kategoriItem = kategori.find(k => k.id === row.kategori_id)
        const warna = kategoriItem?.warna || '#3b82f6'
        
        return (
          <Badge 
            variant="outline" 
            className="text-xs"
            style={{ 
              backgroundColor: `${warna}15`,
              borderColor: warna,
              color: warna
            }}
          >
            <Tag className="w-3 h-3 mr-1"/>
            {getKategoriNama(row.kategori_id)}
          </Badge>
        )
      }
    },
    { 
      header: 'Tahun', 
      cell: (row: Buku) => row.tahun_terbit || '-'
    },
    { 
      header: 'Stok', 
      cell: (row: Buku) => (
        <div className="text-center">
          <span className={`font-semibold ${(row.stok_tersedia ?? 0) > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {row.stok_tersedia ?? 0}
          </span>
          <span className="text-slate-400">/{row.stok ?? 0}</span>
        </div>
      ) 
    },
    { 
      header: 'Rak', 
      cell: (row: Buku) => row.lokasi_rak || '-'
    },
    { 
      header: 'Aksi', 
      cell: (row: Buku) => (
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50" 
            onClick={() => handleOpenDialog(row)}
          >
            <Pencil className="w-4 h-4"/>
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50" 
            onClick={() => { 
              setDeleteId(row.id); 
              setIsDeleteOpen(true) 
            }}
          >
            <Trash2 className="w-4 h-4"/>
          </Button>
        </div>
      ) 
    }
  ]

  /* ================= RENDER ================= */

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Data Buku" 
        description="Kelola koleksi buku perpustakaan" 
        icon={BookOpen}
      >
        <Button 
          variant="outline" 
          onClick={downloadCSV} 
          className="hidden sm:flex"
        >
          <Download className="w-4 h-4 mr-2"/>Export
        </Button>
        <Button 
          onClick={() => handleOpenDialog()} 
          className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
        >
          <Plus className="w-4 h-4 mr-2"/>Tambah Buku
        </Button>
      </PageHeader>

      <DataTable 
        columns={columns} 
        data={filteredData} 
        isLoading={isLoading} 
        searchValue={search} 
        onSearchChange={setSearch} 
        searchPlaceholder="Cari judul, kode, atau penulis..." 
        emptyMessage="Belum ada data buku"
      />

      {/* FORM DIALOG */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingData ? 'Edit Buku' : 'Tambah Buku Baru'}</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Kode Buku *</Label>
                <Input 
                  value={formData.kode_buku} 
                  onChange={e => setFormData({...formData, kode_buku: e.target.value})} 
                  required
                  placeholder="B001"
                />
              </div>
              <div className="space-y-2">
                <Label>ISBN</Label>
                <Input 
                  value={formData.isbn} 
                  onChange={e => setFormData({...formData, isbn: e.target.value})}
                  placeholder="978-3-16-148410-0"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Judul Buku *</Label>
              <Input 
                value={formData.judul} 
                onChange={e => setFormData({...formData, judul: e.target.value})} 
                required
                placeholder="Judul buku lengkap"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Penulis *</Label>
                <Input 
                  value={formData.penulis} 
                  onChange={e => setFormData({...formData, penulis: e.target.value})} 
                  required
                  placeholder="Nama penulis"
                />
              </div>
              <div className="space-y-2">
                <Label>Penerbit</Label>
                <Input 
                  value={formData.penerbit} 
                  onChange={e => setFormData({...formData, penerbit: e.target.value})}
                  placeholder="Nama penerbit"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tahun Terbit</Label>
                <Input 
                  type="number" 
                  min="1900" 
                  max="2100"
                  value={formData.tahun_terbit} 
                  onChange={e => setFormData({...formData, tahun_terbit: e.target.value})}
                  placeholder="2023"
                />
              </div>
              <div className="space-y-2">
  <Label>Kategori</Label>
  <Select 
    value={formData.kategori_id} 
    onValueChange={v => setFormData({...formData, kategori_id: v})}
  >
    <SelectTrigger>
      <SelectValue placeholder="Pilih kategori" />
    </SelectTrigger>
    <SelectContent>
      {kategori.map(k => (
        <SelectItem key={k.id} value={k.id}>
          {k.nama_kategori}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
</div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Stok *</Label>
                <Input 
                  type="number" 
                  min="0" 
                  value={formData.stok} 
                  onChange={e => setFormData({...formData, stok: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Lokasi Rak</Label>
                <Input 
                  value={formData.lokasi_rak} 
                  onChange={e => setFormData({...formData, lokasi_rak: e.target.value})}
                  placeholder="A1, B2, dll"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Deskripsi</Label>
              <Textarea 
                rows={3} 
                value={formData.deskripsi} 
                onChange={e => setFormData({...formData, deskripsi: e.target.value})}
                placeholder="Deskripsi singkat buku..."
              />
            </div>
            
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={handleCloseDialog}
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                Batal
              </Button>
              <Button 
                type="submit" 
                className="bg-gradient-to-r from-amber-500 to-amber-600"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    {editingData ? 'Menyimpan...' : 'Menambahkan...'}
                  </>
                ) : (
                  editingData ? 'Simpan' : 'Tambah'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DELETE DIALOG */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Buku?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. Buku akan dihapus permanen dari database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteId && deleteMutation.mutate(deleteId)} 
              className="bg-red-600 hover:bg-red-700"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Menghapus...
                </>
              ) : 'Hapus'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
"use client"

import React, { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"

import PageHeader from "@/components/shared/PageHeader"
import DataTable, { Column } from "@/components/shared/DataTable"
import { Tags, Plus, Pencil, Trash2, BookOpen, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import { supabase } from "@/lib/supabase"

/* ================= TYPES ================= */
type Kategori = {
  id: string
  nama_kategori: string
  deskripsi?: string | null
  warna?: string | null
  created_at?: string
}

type BukuCount = {
  kategori_id: string | null
  jumlah: number
}

/* ================= COMPONENT ================= */
export default function Kategori() {
  const queryClient = useQueryClient()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [editingData, setEditingData] = useState<Kategori | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [hasBuku, setHasBuku] = useState(false)

  const [formData, setFormData] = useState({
    nama_kategori: "",
    deskripsi: "",
    warna: "#3b82f6",
  })

  /* ================= REAL FETCH DARI DATABASE ================= */
  const { data: kategori = [], isLoading } = useQuery<Kategori[]>({
    queryKey: ["kategori"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("kategori")
        .select("*")
        .order("nama_kategori", { ascending: true })
      
      if (error) {
        toast.error("Gagal memuat data kategori")
        throw error
      }
      return data || []
    },
  })

  const { data: bukuCounts = [] } = useQuery<BukuCount[]>({
    queryKey: ["buku_counts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("buku")
        .select("kategori_id")
      
      if (error) return []
      
      const counts = data.reduce((acc: Record<string, number>, curr) => {
        const key = curr.kategori_id || "null"
        acc[key] = (acc[key] || 0) + 1
        return acc
      }, {})
      
      return Object.entries(counts).map(([kategori_id, jumlah]) => ({
        kategori_id,
        jumlah: jumlah as number
      }))
    },
  })

  /* ================= REAL MUTATIONS DARI DATABASE ================= */
  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const { error } = await supabase
        .from("kategori")
        .insert([{
          nama_kategori: data.nama_kategori.trim(),
          deskripsi: data.deskripsi.trim() || null,
          warna: data.warna
        }])
      
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kategori"] })
      queryClient.invalidateQueries({ queryKey: ["buku_counts"] })
      toast.success("Kategori berhasil ditambahkan")
      handleCloseDialog()
    },
    onError: (error: any) => {
      if (error.code === "23505") {
        toast.error("Nama kategori sudah ada")
      } else {
        toast.error("Gagal menambahkan kategori")
      }
    }
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof formData }) => {
      const { error } = await supabase
        .from("kategori")
        .update({
          nama_kategori: data.nama_kategori.trim(),
          deskripsi: data.deskripsi.trim() || null,
          warna: data.warna
        })
        .eq("id", id)
      
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kategori"] })
      queryClient.invalidateQueries({ queryKey: ["buku"] })
      toast.success("Kategori berhasil diperbarui")
      handleCloseDialog()
    },
    onError: (error: any) => {
      if (error.code === "23505") {
        toast.error("Nama kategori sudah ada")
      } else {
        toast.error("Gagal memperbarui kategori")
      }
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data: bukuData } = await supabase
        .from("buku")
        .select("id")
        .eq("kategori_id", id)
        .limit(1)
      
      if (bukuData && bukuData.length > 0) {
        throw new Error("Kategori sedang digunakan oleh buku")
      }
      
      const { error } = await supabase
        .from("kategori")
        .delete()
        .eq("id", id)
      
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kategori"] })
      queryClient.invalidateQueries({ queryKey: ["buku_counts"] })
      toast.success("Kategori berhasil dihapus")
      setIsDeleteOpen(false)
      setHasBuku(false)
    },
    onError: (error: any) => {
      if (error.message === "Kategori sedang digunakan oleh buku") {
        setHasBuku(true)
      } else {
        toast.error("Gagal menghapus kategori")
      }
    }
  })

  /* ================= HELPERS ================= */
  const handleOpenDialog = (data?: Kategori) => {
    if (data) {
      setEditingData(data)
      setFormData({
        nama_kategori: data.nama_kategori || "",
        deskripsi: data.deskripsi || "",
        warna: data.warna || "#3b82f6"
      })
    } else {
      setEditingData(null)
      setFormData({ 
        nama_kategori: "", 
        deskripsi: "", 
        warna: "#3b82f6" 
      })
    }
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setEditingData(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editingData) {
      updateMutation.mutate({ id: editingData.id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  const handleDelete = (id: string) => {
    setDeleteId(id)
    setHasBuku(false)
    setIsDeleteOpen(true)
  }

  const confirmDelete = () => {
    if (deleteId) deleteMutation.mutate(deleteId)
  }

  const getJumlahBuku = (kategoriId: string) => {
    const found = bukuCounts.find(item => item.kategori_id === kategoriId)
    return found ? found.jumlah : 0
  }

  const filteredData = kategori.filter((k) =>
    k.nama_kategori.toLowerCase().includes(search.toLowerCase()) ||
    (k.deskripsi?.toLowerCase() || "").includes(search.toLowerCase())
  )

  /* ================= CONSTANTS ================= */
  const colorOptions = [
    { name: "Biru", value: "#3b82f6" },
    { name: "Merah", value: "#ef4444" },
    { name: "Hijau", value: "#22c55e" },
    { name: "Kuning", value: "#f59e0b" },
    { name: "Ungu", value: "#8b5cf6" },
    { name: "Pink", value: "#ec4899" },
    { name: "Cyan", value: "#06b6d4" },
    { name: "Orange", value: "#f97316" },
    { name: "Teal", value: "#14b8a6" },
    { name: "Indigo", value: "#6366f1" }
  ]

  /* ================= TABLE ================= */
  const columns: Column<Kategori>[] = [
    {
      header: "Warna",
      cell: (row: Kategori) => (
        <div className="flex items-center justify-center">
          <div
            className="w-6 h-6 rounded-full shadow-sm border border-slate-200"
            style={{ backgroundColor: row.warna || "#3b82f6" }}
            title={row.warna || "#3b82f6"}
          />
        </div>
      ),
      width: "80px",
      cellClassName: "text-center"
    },
    {
      header: "Nama Kategori",
      cell: (row: Kategori) => (
        <div>
          <span className="font-medium">{row.nama_kategori}</span>
          {row.deskripsi && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-1">
              {row.deskripsi}
            </p>
          )}
        </div>
      ),
    },
    {
      header: "Jumlah Buku",
      cell: (row: Kategori) => {
        const jumlah = getJumlahBuku(row.id)
        return (
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-slate-400" />
            <span className={`font-semibold ${jumlah === 0 ? "text-slate-400" : "text-slate-800"}`}>
              {jumlah}
            </span>
          </div>
        )
      },
      width: "120px"
    },
    {
      header: "Aksi",
      cell: (row: Kategori) => {
        const jumlahBuku = getJumlahBuku(row.id)
        return (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              onClick={() => handleOpenDialog(row)}
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={`h-8 w-8 ${jumlahBuku > 0 ? 'text-slate-400 cursor-not-allowed' : 'text-red-600 hover:text-red-700 hover:bg-red-50'}`}
              onClick={() => jumlahBuku === 0 && handleDelete(row.id)}
              disabled={jumlahBuku > 0}
              title={jumlahBuku > 0 ? "Tidak dapat dihapus karena memiliki buku" : "Hapus"}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )
      },
      width: "100px",
      cellClassName: "text-center"
    },
  ]

  /* ================= RENDER ================= */
  return (
    <div className="space-y-6">
      <PageHeader
        title="Kategori Buku"
        description="Kelola kategori koleksi buku"
        icon={Tags}
      >
        <Button
          onClick={() => handleOpenDialog()}
          className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Tambah Kategori
        </Button>
      </PageHeader>

      <DataTable
        columns={columns}
        data={filteredData}
        isLoading={isLoading}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari kategori..."
        emptyMessage="Belum ada kategori"
      />

      {/* FORM DIALOG */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingData ? "Edit Kategori" : "Tambah Kategori Baru"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Nama Kategori *</Label>
              <Input
                value={formData.nama_kategori}
                onChange={(e) =>
                  setFormData({ ...formData, nama_kategori: e.target.value })
                }
                required
                placeholder="Contoh: Programming, Fiksi, dll"
              />
            </div>

            <div className="space-y-2">
              <Label>Deskripsi</Label>
              <Textarea
                value={formData.deskripsi}
                onChange={(e) =>
                  setFormData({ ...formData, deskripsi: e.target.value })
                }
                rows={3}
                placeholder="Deskripsi singkat kategori..."
              />
            </div>

            <div className="space-y-2">
              <Label>Warna</Label>
              <div className="flex flex-wrap gap-2">
                {colorOptions.map((color) => (
                  <div key={color.value} className="flex flex-col items-center">
                    <button
                      type="button"
                      className={`w-10 h-10 rounded-full transition-transform border-2 ${
                        formData.warna === color.value
                          ? "border-slate-800 scale-110"
                          : "border-slate-300"
                      }`}
                      style={{ backgroundColor: color.value }}
                      onClick={() =>
                        setFormData({ ...formData, warna: color.value })
                      }
                      title={color.name}
                    />
                    <span className="text-xs mt-1 text-slate-500">
                      {color.name}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-full border border-slate-300"
                  style={{ backgroundColor: formData.warna }}
                />
                <Input
                  value={formData.warna}
                  onChange={(e) =>
                    setFormData({ ...formData, warna: e.target.value })
                  }
                  className="font-mono text-sm"
                />
              </div>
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
                    {editingData ? "Menyimpan..." : "Menambahkan..."}
                  </>
                ) : (
                  editingData ? "Simpan" : "Tambah"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DELETE DIALOG */}
      <AlertDialog open={isDeleteOpen} onOpenChange={(open) => {
        if (!open) {
          setHasBuku(false)
          setDeleteId(null)
        }
        setIsDeleteOpen(open)
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {hasBuku ? "Tidak Dapat Dihapus" : "Hapus Kategori?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {hasBuku ? (
                <div className="space-y-2">
                  <div className="flex items-start gap-2 text-red-600">
                    <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                    <p>Kategori ini tidak dapat dihapus karena masih digunakan oleh beberapa buku.</p>
                  </div>
                  <p className="text-slate-600">Pindahkan atau hapus buku yang menggunakan kategori ini terlebih dahulu.</p>
                </div>
              ) : (
                "Tindakan ini tidak dapat dibatalkan. Kategori akan dihapus permanen dari database."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setHasBuku(false)}>
              {hasBuku ? "Tutup" : "Batal"}
            </AlertDialogCancel>
            {!hasBuku && (
              <AlertDialogAction
                onClick={confirmDelete}
                className="bg-red-600 hover:bg-red-700"
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Menghapus...
                  </>
                ) : (
                  "Hapus"
                )}
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
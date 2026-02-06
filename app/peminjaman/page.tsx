"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import PageHeader from "@/components/shared/PageHeader";
import DataTable from "@/components/shared/DataTable";
import StatusBadge from "@/components/shared/StatusBadge";
import { HandHeart, Plus, Trash2, BookOpen, X, Calendar, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { format, addDays, parseISO } from "date-fns";
import { id } from "date-fns/locale";
import { supabase } from "@/lib/supabase";

/* =====================
   TYPES (SESUAI DATABASE)
===================== */
type Anggota = {
  id: string; // uuid
  nama: string;
  nis_nip: string;
  status: string;
  jenis: string;
  kelas_jabatan?: string;
};

type Buku = {
  id: string; // uuid
  judul: string;
  kode_buku: string;
  stok_tersedia: number | null;
  stok: number | null;
};

type PeminjamanItem = {
  id: string; // uuid
  kode_pinjam: string;
  anggota_id: string;
  anggota_nama: string;
  anggota_nis_nip: string;
  tanggal_pinjam: string | null;
  tanggal_jatuh_tempo: string | null;
  status: string;
  total_buku: number;
  created_at: string;
};

type DetailPeminjaman = {
  id: string;
  buku_id: string;
  buku_judul: string;
  buku_kode: string;
};

type FormData = {
  anggota_id: string;
  buku_ids: string[];
  durasi: number;
};

export default function Peminjaman() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState<FormData>({
    anggota_id: "",
    buku_ids: [],
    durasi: 7,
  });
  const [selectedBuku, setSelectedBuku] = useState<Buku[]>([]);
  const [detailPeminjaman, setDetailPeminjaman] = useState<DetailPeminjaman[]>([]);

  const queryClient = useQueryClient();

  /* =====================
     REAL QUERIES DARI DATABASE
  ===================== */
  const { data: peminjaman = [], isLoading } = useQuery<PeminjamanItem[]>({
    queryKey: ["peminjaman"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("peminjaman")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching peminjaman:", error);
        toast.error("Gagal memuat data peminjaman");
        throw error;
      }
      return data as PeminjamanItem[];
    },
  });

  const { data: anggota = [] } = useQuery<Anggota[]>({
    queryKey: ["anggota_aktif"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("anggota")
        .select("*")
        .eq("status", "aktif")
        .order("nama", { ascending: true });

      if (error) {
        console.error("Error fetching anggota:", error);
        return [];
      }
      return data as Anggota[];
    },
  });

  const { data: buku = [] } = useQuery<Buku[]>({
    queryKey: ["buku_tersedia"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("buku")
        .select("id, judul, kode_buku, stok_tersedia, stok")
        .order("judul", { ascending: true });

      if (error) {
        console.error("Error fetching buku:", error);
        return [];
      }
      return data as Buku[];
    },
  });

  // Query untuk mendapatkan detail peminjaman saat hapus
  const { data: detailPeminjamanData = [] } = useQuery<DetailPeminjaman[]>({
    queryKey: ["detail_peminjaman", deleteId],
    queryFn: async () => {
      if (!deleteId) return [];
      
      const { data, error } = await supabase
        .from("detail_peminjaman")
        .select("id, buku_id, buku_judul, buku_kode")
        .eq("peminjaman_id", deleteId);

      if (error) {
        console.error("Error fetching detail peminjaman:", error);
        return [];
      }
      return data as DetailPeminjaman[];
    },
    enabled: !!deleteId && isDeleteOpen,
  });

  /* =====================
     REAL MUTATIONS
  ===================== */
  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      // 1. Validasi
      if (selectedBuku.length === 0) {
        throw new Error("Pilih minimal 1 buku");
      }

      // 2. Cari data anggota
      const selectedAnggota = anggota.find((a) => a.id === data.anggota_id);
      if (!selectedAnggota) {
        throw new Error("Anggota tidak ditemukan");
      }

      // 3. Generate kode pinjam
      const today = new Date();
      const kode = `PJM-${today.getFullYear()}${(today.getMonth() + 1)
        .toString()
        .padStart(2, "0")}${today
        .getDate()
        .toString()
        .padStart(2, "0")}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

      // 4. Insert data peminjaman
      const peminjamanData = {
        kode_pinjam: kode,
        anggota_id: data.anggota_id,
        anggota_nama: selectedAnggota.nama,
        anggota_nis_nip: selectedAnggota.nis_nip,
        tanggal_pinjam: format(today, "yyyy-MM-dd"),
        tanggal_jatuh_tempo: format(addDays(today, data.durasi), "yyyy-MM-dd"),
        status: "dipinjam",
        total_buku: selectedBuku.length,
      };

      const { data: newPeminjaman, error: peminjamanError } = await supabase
        .from("peminjaman")
        .insert(peminjamanData)
        .select()
        .single();

      if (peminjamanError) throw peminjamanError;

      // 5. Insert detail peminjaman dan update stok buku
      const detailPromises = selectedBuku.map(async (bukuItem) => {
        // Insert detail
        const { error: detailError } = await supabase
          .from("detail_peminjaman")
          .insert({
            peminjaman_id: newPeminjaman.id,
            buku_id: bukuItem.id,
            buku_judul: bukuItem.judul,
            buku_kode: bukuItem.kode_buku,
            jumlah: 1,
            status: "dipinjam",
          });

        if (detailError) throw detailError;

        // Update stok buku
        const { error: bukuError } = await supabase
          .from("buku")
          .update({
            stok_tersedia: (bukuItem.stok_tersedia || 0) - 1,
          })
          .eq("id", bukuItem.id);

        if (bukuError) throw bukuError;
      });

      await Promise.all(detailPromises);

      return newPeminjaman;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["peminjaman"] });
      queryClient.invalidateQueries({ queryKey: ["buku_tersedia"] });
      queryClient.invalidateQueries({ queryKey: ["buku"] });
      toast.success("Peminjaman berhasil dibuat");
      handleCloseDialog();
    },
    onError: (error: any) => {
      console.error("Create peminjaman error:", error);
      toast.error(error.message || "Gagal membuat peminjaman");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      // 1. Kembalikan stok buku terlebih dahulu
      const { data: details, error: detailError } = await supabase
        .from("detail_peminjaman")
        .select("buku_id")
        .eq("peminjaman_id", id);

      if (detailError) throw detailError;

      // Update stok untuk setiap buku
      const updatePromises = details.map(async (detail) => {
        const { error: updateError } = await supabase
          .from("buku")
          .update({
            stok_tersedia: supabase.rpc("increment", {
              table_name: "buku",
              column_name: "stok_tersedia",
              id: detail.buku_id,
              amount: 1,
            }),
          })
          .eq("id", detail.buku_id);

        if (updateError) throw updateError;
      });

      await Promise.all(updatePromises);

      // 2. Hapus detail peminjaman
      const { error: deleteDetailError } = await supabase
        .from("detail_peminjaman")
        .delete()
        .eq("peminjaman_id", id);

      if (deleteDetailError) throw deleteDetailError;

      // 3. Hapus peminjaman
      const { error: deletePeminjamanError } = await supabase
        .from("peminjaman")
        .delete()
        .eq("id", id);

      if (deletePeminjamanError) throw deletePeminjamanError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["peminjaman"] });
      queryClient.invalidateQueries({ queryKey: ["buku_tersedia"] });
      queryClient.invalidateQueries({ queryKey: ["detail_peminjaman"] });
      toast.success("Peminjaman berhasil dihapus");
      setIsDeleteOpen(false);
      setDeleteId(null);
    },
    onError: (error: any) => {
      console.error("Delete peminjaman error:", error);
      toast.error("Gagal menghapus peminjaman");
    },
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("action") === "new") setIsDialogOpen(true);
  }, []);

  const handleOpenDialog = () => {
    setFormData({ anggota_id: "", buku_ids: [], durasi: 7 });
    setSelectedBuku([]);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedBuku([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.anggota_id) {
      toast.error("Pilih anggota terlebih dahulu");
      return;
    }
    
    if (selectedBuku.length === 0) {
      toast.error("Pilih minimal 1 buku");
      return;
    }
    
    createMutation.mutate(formData);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (deleteId !== null) deleteMutation.mutate(deleteId);
  };

  const addBuku = (bukuId: string) => {
    const bukuItem = buku.find((b) => b.id === bukuId);

    if (bukuItem) {
      // Cek apakah buku sudah dipilih
      if (selectedBuku.find((b) => b.id === bukuItem.id)) {
        toast.error("Buku sudah dipilih");
        return;
      }

      // Cek stok tersedia
      if ((bukuItem.stok_tersedia || 0) <= 0) {
        toast.error("Stok buku tidak tersedia");
        return;
      }

      // Cek maksimal 5 buku per peminjaman
      if (selectedBuku.length >= 5) {
        toast.error("Maksimal 5 buku per peminjaman");
        return;
      }

      setSelectedBuku([...selectedBuku, bukuItem]);
      setFormData({
        ...formData,
        buku_ids: [...formData.buku_ids, bukuItem.id],
      });
    }
  };

  const removeBuku = (bukuId: string) => {
    setSelectedBuku(selectedBuku.filter((b) => b.id !== bukuId));
    setFormData({
      ...formData,
      buku_ids: formData.buku_ids.filter((id) => id !== bukuId),
    });
  };

  const getAnggotaInfo = (anggotaId: string) => {
    const found = anggota.find((a) => a.id === anggotaId);
    return found
      ? `${found.nama} (${found.nis_nip}) - ${found.jenis} - ${found.kelas_jabatan || "-"}`
      : "";
  };

  const availableBuku = buku.filter((b) => (b.stok_tersedia || 0) > 0);

  const filteredData = peminjaman.filter(
    (p) =>
      p.anggota_nama?.toLowerCase().includes(search.toLowerCase()) ||
      p.kode_pinjam?.toLowerCase().includes(search.toLowerCase()) ||
      p.anggota_nis_nip?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      header: "Kode Pinjam",
      cell: (row: PeminjamanItem) => (
        <div>
          <span className="font-mono text-sm bg-slate-100 px-2 py-1 rounded">
            {row.kode_pinjam}
          </span>
          <p className="text-xs text-slate-500 mt-1">
            {format(parseISO(row.created_at), "dd MMM yyyy HH:mm", {
              locale: id,
            })}
          </p>
        </div>
      ),
      width: "180px",
    },
    {
      header: "Peminjam",
      cell: (row: PeminjamanItem) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <p className="font-medium">{row.anggota_nama}</p>
            <p className="text-sm text-slate-500">{row.anggota_nis_nip}</p>
          </div>
        </div>
      ),
    },
    {
      header: "Tanggal",
      cell: (row: PeminjamanItem) => (
        <div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span className="text-sm">
              {row.tanggal_pinjam
                ? format(parseISO(row.tanggal_pinjam), "dd MMM yyyy", {
                    locale: id,
                  })
                : "-"}
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Jatuh tempo:{" "}
            {row.tanggal_jatuh_tempo
              ? format(parseISO(row.tanggal_jatuh_tempo), "dd MMM yyyy", {
                  locale: id,
                })
              : "-"}
          </div>
        </div>
      ),
      width: "180px",
    },
    {
      header: "Buku",
      cell: (row: PeminjamanItem) => (
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-amber-500" />
          <span className="font-semibold">{row.total_buku || 0} buku</span>
        </div>
      ),
      width: "100px",
      cellClassName: "text-center",
    },
    {
      header: "Status",
      cell: (row: PeminjamanItem) => <StatusBadge status={row.status} />,
      width: "120px",
    },
    {
      header: "Aksi",
      cell: (row: PeminjamanItem) => (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
          onClick={() => handleDelete(row.id)}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      ),
      width: "80px",
      cellClassName: "text-center",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Data Peminjaman"
        description="Kelola transaksi peminjaman buku"
        icon={HandHeart}
      >
        <Button
          onClick={handleOpenDialog}
          className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Peminjaman Baru
        </Button>
      </PageHeader>

      <DataTable
        columns={columns}
        data={filteredData}
        isLoading={isLoading}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari kode, nama, atau NIS/NIP peminjam..."
        emptyMessage="Belum ada data peminjaman"
      />

      {/* DIALOG TAMBAH PEMINJAMAN */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Peminjaman Baru</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* ANGGOTA */}
            <div className="space-y-2">
              <Label>Anggota *</Label>
              <Select
                value={formData.anggota_id}
                onValueChange={(value) =>
                  setFormData({ ...formData, anggota_id: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih anggota" />
                </SelectTrigger>
                <SelectContent>
                  {anggota.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.nama} ({a.nis_nip}) - {a.jenis} - {a.kelas_jabatan || "-"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formData.anggota_id && (
                <p className="text-sm text-slate-600">
                  {getAnggotaInfo(formData.anggota_id)}
                </p>
              )}
            </div>

            {/* DURASI */}
            <div className="space-y-2">
              <Label>Durasi Peminjaman (hari) *</Label>
              <Select
                value={formData.durasi.toString()}
                onValueChange={(value) =>
                  setFormData({ ...formData, durasi: parseInt(value) })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 Hari</SelectItem>
                  <SelectItem value="7">7 Hari (1 Minggu)</SelectItem>
                  <SelectItem value="14">14 Hari (2 Minggu)</SelectItem>
                  <SelectItem value="30">30 Hari (1 Bulan)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-slate-500">
                Jatuh tempo: {format(addDays(new Date(), formData.durasi), "dd MMMM yyyy", { locale: id })}
              </p>
            </div>

            {/* TAMBAH BUKU */}
            <div className="space-y-2">
              <Label>Tambah Buku *</Label>
              <div className="flex gap-2">
                <Select onValueChange={addBuku}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih buku..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableBuku.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.judul} ({b.kode_buku}) - Tersedia: {b.stok_tersedia || 0}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <p className="text-xs text-slate-500">
                Maksimal 5 buku per peminjaman
              </p>
            </div>

            {/* DAFTAR BUKU DIPILIH */}
            {selectedBuku.length > 0 && (
              <div className="space-y-2">
                <Label>Buku yang Dipilih ({selectedBuku.length})</Label>
                <div className="space-y-2">
                  {selectedBuku.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200"
                    >
                      <div className="flex items-center gap-3">
                        <BookOpen className="w-5 h-5 text-amber-500" />
                        <div>
                          <p className="font-medium">{b.judul}</p>
                          <p className="text-sm text-slate-500">
                            {b.kode_buku} - Stok tersedia: {b.stok_tersedia || 0}
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => removeBuku(b.id)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SUMMARY */}
            {selectedBuku.length > 0 && (
              <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-slate-800 mb-2">Ringkasan Peminjaman</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="text-slate-600">Jumlah Buku:</div>
                  <div className="font-semibold">{selectedBuku.length} buku</div>
                  
                  <div className="text-slate-600">Tanggal Pinjam:</div>
                  <div className="font-semibold">
                    {format(new Date(), "dd MMMM yyyy", { locale: id })}
                  </div>
                  
                  <div className="text-slate-600">Jatuh Tempo:</div>
                  <div className="font-semibold">
                    {format(addDays(new Date(), formData.durasi), "dd MMMM yyyy", { locale: id })}
                  </div>
                  
                  <div className="text-slate-600">Durasi:</div>
                  <div className="font-semibold">{formData.durasi} hari</div>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseDialog}
                disabled={createMutation.isPending}
              >
                Batal
              </Button>
              <Button
                type="submit"
                className="bg-gradient-to-r from-amber-500 to-amber-600"
                disabled={createMutation.isPending || selectedBuku.length === 0}
              >
                {createMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Membuat peminjaman...
                  </>
                ) : (
                  "Buat Peminjaman"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ALERT DIALOG HAPUS */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Peminjaman?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini akan:
              <ul className="list-disc pl-5 mt-2 space-y-1">
                <li>Menghapus data peminjaman</li>
                <li>Menghapus detail peminjaman</li>
                <li>Mengembalikan stok buku yang dipinjam</li>
              </ul>
              <p className="mt-3 text-red-600 font-medium">
                Tindakan ini tidak dapat dibatalkan!
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              Batal
            </AlertDialogCancel>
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
                "Hapus Peminjaman"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import PageHeader from '@/components/shared/PageHeader';
import DataTable, { Column } from '@/components/shared/DataTable';
import StatusBadge from '@/components/shared/StatusBadge';
import { RotateCcw, Plus, Trash2, Calendar, Clock, DollarSign, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { format, differenceInDays, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';

type Peminjaman = {
  id: string;
  kode_pinjam: string;
  anggota_id: string;
  anggota_nama: string;
  tanggal_pinjam: string;
  tanggal_jatuh_tempo: string;
  status: string;
  created_at: string;
};

type Pengembalian = {
  id: string;
  kode_kembali: string;
  kode_pinjam: string;
  anggota_id: string;
  anggota_nama: string;
  tanggal_kembali: string;
  terlambat_hari: number;
  denda: number;
  catatan?: string;
  created_at: string;
};

type DetailPeminjaman = {
  id: string;
  peminjaman_id: string;
  buku_id: string;
  buku_judul: string;
  buku_kode: string;
  jumlah: number;
  status: string;
};

type Buku = {
  id: string;
  judul: string;
  kode_buku: string;
  stok_tersedia: number;
  stok: number;
};

type Pengaturan = {
  id: string;
  key: string;
  value: string;
  label?: string;
};

export default function Pengembalian() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({ peminjaman_id: '', catatan: '' });
  const [selectedPeminjaman, setSelectedPeminjaman] = useState<Peminjaman | null>(null);

  const queryClient = useQueryClient();

  /* =====================
     REAL QUERIES DARI DATABASE
  ===================== */
  const { data: pengembalian = [], isLoading } = useQuery<Pengembalian[]>({
    queryKey: ['pengembalian'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pengembalian')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching pengembalian:', error);
        toast.error('Gagal memuat data pengembalian');
        return [];
      }
      return data as Pengembalian[];
    }
  });

  const { data: peminjamanAktif = [] } = useQuery<Peminjaman[]>({
    queryKey: ['peminjaman_aktif'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('peminjaman')
        .select('*')
        .eq('status', 'dipinjam')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching peminjaman:', error);
        return [];
      }
      return data as Peminjaman[];
    }
  });

  // Query detail peminjaman saat peminjaman dipilih
  const { data: detailPeminjamanData = [] } = useQuery<DetailPeminjaman[]>({
    queryKey: ['detail_peminjaman', formData.peminjaman_id],
    queryFn: async () => {
      if (!formData.peminjaman_id) return [];
      
      const { data, error } = await supabase
        .from('detail_peminjaman')
        .select('*')
        .eq('peminjaman_id', formData.peminjaman_id)
        .eq('status', 'dipinjam');

      if (error) {
        console.error('Error fetching detail peminjaman:', error);
        return [];
      }
      return data as DetailPeminjaman[];
    },
    enabled: !!formData.peminjaman_id && isDialogOpen,
  });

  const { data: buku = [] } = useQuery<Buku[]>({
    queryKey: ['buku'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('buku')
        .select('id, judul, kode_buku, stok_tersedia, stok')
        .order('judul', { ascending: true });

      if (error) {
        console.error('Error fetching buku:', error);
        return [];
      }
      return data as Buku[];
    }
  });

  const { data: pengaturan = [] } = useQuery<Pengaturan[]>({
    queryKey: ['pengaturan'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pengaturan')
        .select('*')
        .in('key', ['denda_per_hari', 'max_hari_pinjam']);

      if (error) {
        console.error('Error fetching pengaturan:', error);
        return [];
      }
      return data as Pengaturan[];
    }
  });

  // Ambil nilai denda per hari dari pengaturan
  const dendaPerHari = parseInt(
    pengaturan.find(p => p.key === 'denda_per_hari')?.value || '2000'
  );

  /* =====================
     REAL MUTATIONS
  ===================== */
  const createMutation = useMutation({
    mutationFn: async (data: { peminjaman_id: string; catatan: string }) => {
      if (!selectedPeminjaman) throw new Error('Peminjaman belum dipilih');

      const today = new Date();
      // Generate kode pengembalian
      const kode = `KMB-${today.getFullYear()}${(today.getMonth() + 1)
        .toString()
        .padStart(2, '0')}${today
        .getDate()
        .toString()
        .padStart(2, '0')}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

      // Hitung keterlambatan
      const jatuhTempo = parseISO(selectedPeminjaman.tanggal_jatuh_tempo);
      const terlambatHari = Math.max(0, differenceInDays(today, jatuhTempo));
      const totalDenda = terlambatHari * dendaPerHari;

      // 1. Insert data pengembalian
      const pengembalianData = {
        kode_kembali: kode,
        peminjaman_id: data.peminjaman_id,
        kode_pinjam: selectedPeminjaman.kode_pinjam,
        anggota_id: selectedPeminjaman.anggota_id,
        anggota_nama: selectedPeminjaman.anggota_nama,
        tanggal_kembali: format(today, 'yyyy-MM-dd'),
        terlambat_hari: terlambatHari,
        denda: totalDenda,
        catatan: data.catatan || null
      };

      const { data: newPengembalian, error: pengembalianError } = await supabase
        .from('pengembalian')
        .insert(pengembalianData)
        .select()
        .single();

      if (pengembalianError) throw pengembalianError;

      // 2. Update status peminjaman menjadi 'dikembalikan'
      const { error: updatePeminjamanError } = await supabase
        .from('peminjaman')
        .update({ 
          status: 'dikembalikan'
        })
        .eq('id', data.peminjaman_id);

      if (updatePeminjamanError) throw updatePeminjamanError;

      // 3. Update detail peminjaman dan kembalikan stok buku
      const detailPromises = detailPeminjamanData.map(async (detail) => {
        // Update status detail peminjaman
        const { error: detailError } = await supabase
          .from('detail_peminjaman')
          .update({ 
            status: 'dikembalikan'
          })
          .eq('id', detail.id);

        if (detailError) throw detailError;

        // Kembalikan stok buku
        const bukuItem = buku.find(b => b.id === detail.buku_id);
        if (bukuItem) {
          const { error: bukuError } = await supabase
            .from('buku')
            .update({
              stok_tersedia: (bukuItem.stok_tersedia || 0) + detail.jumlah
            })
            .eq('id', bukuItem.id);

          if (bukuError) throw bukuError;
        }
      });

      await Promise.all(detailPromises);

      // 4. Jika ada denda, buat record di tabel denda
      if (totalDenda > 0) {
        const { error: dendaError } = await supabase
          .from('denda')
          .insert({
            anggota_id: selectedPeminjaman.anggota_id,
            anggota_nama: selectedPeminjaman.anggota_nama,
            peminjaman_id: data.peminjaman_id,
            pengembalian_id: newPengembalian.id,
            jumlah: totalDenda,
            terlambat_hari: terlambatHari,
            status: 'belum_dibayar'
          });

        if (dendaError) throw dendaError;
      }

      return newPengembalian;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pengembalian'] });
      queryClient.invalidateQueries({ queryKey: ['peminjaman_aktif'] });
      queryClient.invalidateQueries({ queryKey: ['buku'] });
      queryClient.invalidateQueries({ queryKey: ['peminjaman'] });
      queryClient.invalidateQueries({ queryKey: ['denda'] });
      toast.success('Pengembalian berhasil diproses');
      handleCloseDialog();
    },
    onError: (error: any) => {
      console.error('Create pengembalian error:', error);
      toast.error(error.message || 'Gagal memproses pengembalian');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      // 1. Dapatkan data pengembalian yang akan dihapus
      const { data: pengembalianData, error: fetchError } = await supabase
        .from('pengembalian')
        .select('*')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;

      // 2. Hapus record denda terkait jika ada
      await supabase
        .from('denda')
        .delete()
        .eq('pengembalian_id', id);

      // 3. Kembalikan status peminjaman menjadi 'dipinjam'
      await supabase
        .from('peminjaman')
        .update({ 
          status: 'dipinjam'
        })
        .eq('id', pengembalianData.peminjaman_id);

      // 4. Kembalikan status detail peminjaman dan kurangi stok buku
      const { data: details, error: detailError } = await supabase
        .from('detail_peminjaman')
        .select('*')
        .eq('peminjaman_id', pengembalianData.peminjaman_id);

      if (detailError) throw detailError;

      const updatePromises = details.map(async (detail) => {
        // Kembalikan status detail
        await supabase
          .from('detail_peminjaman')
          .update({ 
            status: 'dipinjam'
          })
          .eq('id', detail.id);

        // Kurangi stok buku
        const bukuItem = buku.find(b => b.id === detail.buku_id);
        if (bukuItem) {
          await supabase
            .from('buku')
            .update({
              stok_tersedia: (bukuItem.stok_tersedia || 0) - detail.jumlah
            })
            .eq('id', bukuItem.id);
        }
      });

      await Promise.all(updatePromises);

      // 5. Hapus pengembalian
      const { error: deleteError } = await supabase
        .from('pengembalian')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pengembalian'] });
      queryClient.invalidateQueries({ queryKey: ['peminjaman_aktif'] });
      queryClient.invalidateQueries({ queryKey: ['buku'] });
      queryClient.invalidateQueries({ queryKey: ['peminjaman'] });
      queryClient.invalidateQueries({ queryKey: ['denda'] });
      toast.success('Pengembalian berhasil dihapus');
      setIsDeleteOpen(false);
      setDeleteId(null);
    },
    onError: (error: any) => {
      console.error('Delete pengembalian error:', error);
      toast.error('Gagal menghapus pengembalian');
    }
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('action') === 'new') setIsDialogOpen(true);
  }, []);

  const handleOpenDialog = () => {
    setFormData({ peminjaman_id: '', catatan: '' });
    setSelectedPeminjaman(null);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedPeminjaman(null);
  };

  const handleSelectPeminjaman = (peminjamanId: string) => {
    const pinjam = peminjamanAktif.find(p => p.id === peminjamanId) || null;
    setSelectedPeminjaman(pinjam);
    setFormData({ ...formData, peminjaman_id: peminjamanId });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPeminjaman) {
      toast.error('Pilih peminjaman terlebih dahulu');
      return;
    }
    createMutation.mutate(formData);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (deleteId) deleteMutation.mutate(deleteId);
  };

  const calculateDenda = () => {
    if (!selectedPeminjaman) return 0;
    const today = new Date();
    const jatuhTempo = parseISO(selectedPeminjaman.tanggal_jatuh_tempo);
    const terlambatHari = Math.max(0, differenceInDays(today, jatuhTempo));
    return terlambatHari * dendaPerHari;
  };

  const terlambatHari = selectedPeminjaman 
    ? Math.max(0, differenceInDays(new Date(), parseISO(selectedPeminjaman.tanggal_jatuh_tempo)))
    : 0;

  const filteredData = pengembalian.filter(
    p =>
      p.anggota_nama?.toLowerCase().includes(search.toLowerCase()) ||
      p.kode_kembali?.toLowerCase().includes(search.toLowerCase()) ||
      p.kode_pinjam?.toLowerCase().includes(search.toLowerCase())
  );

  const columns: Column<Pengembalian>[] = [
    {
      header: 'Kode Kembali',
      cell: (row: Pengembalian) => (
        <div>
          <span className="font-mono text-sm bg-slate-100 px-2 py-1 rounded">
            {row.kode_kembali}
          </span>
          <p className="text-xs text-slate-500 mt-1">
            {row.kode_pinjam}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {format(parseISO(row.created_at), 'dd MMM yyyy HH:mm', { locale: id })}
          </p>
        </div>
      ),
      width: '180px'
    },
    {
      header: 'Anggota',
      cell: (row: Pengembalian) => (
        <div>
          <p className="font-medium">{row.anggota_nama}</p>
          <p className="text-sm text-slate-500">
            {format(parseISO(row.tanggal_kembali), 'dd MMM yyyy', { locale: id })}
          </p>
        </div>
      )
    },
    {
      header: 'Status',
      cell: (row: Pengembalian) => (
        row.terlambat_hari > 0 ? (
          <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200">
            <Clock className="w-3 h-3 mr-1" />
            Terlambat
          </Badge>
        ) : (
          <Badge variant="outline" className="bg-emerald-50 text-emerald-600 border-emerald-200">
            <Calendar className="w-3 h-3 mr-1" />
            Tepat Waktu
          </Badge>
        )
      ),
      width: '120px'
    },
    {
      header: 'Keterlambatan',
      cell: (row: Pengembalian) => (
        <div className="text-center">
          <span className={`font-semibold ${row.terlambat_hari > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
            {row.terlambat_hari} hari
          </span>
        </div>
      ),
      width: '120px'
    },
    {
      header: 'Denda',
      cell: (row: Pengembalian) => (
        row.denda > 0 ? (
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-red-500" />
            <span className="font-semibold text-red-600">
              Rp {row.denda.toLocaleString('id-ID')}
            </span>
          </div>
        ) : (
          <span className="text-slate-400">-</span>
        )
      ),
      width: '140px'
    },
    {
      header: 'Aksi',
      cell: (row: Pengembalian) => (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
          onClick={() => handleDelete(row.id)}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      ),
      width: '80px',
      cellClassName: 'text-center'
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Data Pengembalian" 
        description="Kelola transaksi pengembalian buku" 
        icon={RotateCcw}
      >
        <Button 
          onClick={handleOpenDialog} 
          className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Proses Pengembalian
        </Button>
      </PageHeader>

      <DataTable
        columns={columns}
        data={filteredData}
        isLoading={isLoading}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari kode atau nama..."
        emptyMessage="Belum ada data pengembalian"
      />

      {/* DIALOG PROSES PENGEMBALIAN */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Proses Pengembalian Buku</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* PILIH PEMINJAMAN */}
            <div className="space-y-2">
              <Label>Pilih Peminjaman *</Label>
              <Select
                value={formData.peminjaman_id}
                onValueChange={handleSelectPeminjaman}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih peminjaman yang akan dikembalikan" />
                </SelectTrigger>
                <SelectContent>
                  {peminjamanAktif.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.kode_pinjam} - {p.anggota_nama} - {format(parseISO(p.tanggal_pinjam), 'dd/MM/yy')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* DETAIL PEMINJAMAN */}
            {selectedPeminjaman && (
              <>
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <h4 className="font-semibold text-slate-800 mb-3">Detail Peminjaman</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-sm text-slate-500">Kode Pinjam</p>
                      <p className="font-medium">{selectedPeminjaman.kode_pinjam}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Anggota</p>
                      <p className="font-medium">{selectedPeminjaman.anggota_nama}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Tanggal Pinjam</p>
                      <p className="font-medium">
                        {format(parseISO(selectedPeminjaman.tanggal_pinjam), 'dd MMMM yyyy', { locale: id })}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Jatuh Tempo</p>
                      <p className="font-medium">
                        {format(parseISO(selectedPeminjaman.tanggal_jatuh_tempo), 'dd MMMM yyyy', { locale: id })}
                      </p>
                    </div>
                  </div>
                </div>

                {/* DAFTAR BUKU YANG DIPINJAM */}
                {detailPeminjamanData.length > 0 && (
                  <div className="space-y-2">
                    <Label>Buku yang Dipinjam ({detailPeminjamanData.length})</Label>
                    <div className="space-y-2">
                      {detailPeminjamanData.map((detail) => (
                        <div
                          key={detail.id}
                          className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200"
                        >
                          <div className="flex items-center gap-3">
                            <BookOpen className="w-5 h-5 text-amber-500" />
                            <div>
                              <p className="font-medium">{detail.buku_judul}</p>
                              <p className="text-sm text-slate-500">
                                {detail.buku_kode} - Jumlah: {detail.jumlah}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* PERHITUNGAN DENDA */}
                <div className={`p-4 rounded-lg border ${terlambatHari > 0 ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>
                  <h4 className="font-semibold text-slate-800 mb-3">Perhitungan Denda</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-sm text-slate-500">Status</p>
                      <p className={`font-semibold ${terlambatHari > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                        {terlambatHari > 0 ? 'TERLAMBAT' : 'TEPAT WAKTU'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Keterlambatan</p>
                      <p className="font-semibold">{terlambatHari} hari</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Denda per Hari</p>
                      <p className="font-medium">Rp {dendaPerHari.toLocaleString('id-ID')}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Total Denda</p>
                      <p className="font-bold text-lg text-red-600">
                        Rp {calculateDenda().toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>
                  {terlambatHari > 0 && (
                    <p className="text-sm text-red-600 mt-2">
                      * Denda akan ditambahkan ke data denda untuk pembayaran
                    </p>
                  )}
                </div>

                {/* CATATAN */}
                <div className="space-y-2">
                  <Label>Catatan (Opsional)</Label>
                  <Textarea
                    value={formData.catatan}
                    onChange={(e) => setFormData({...formData, catatan: e.target.value})}
                    placeholder="Tambahkan catatan jika diperlukan..."
                    rows={3}
                  />
                </div>

                {/* SUMMARY */}
                <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-slate-800 mb-2">Ringkasan Pengembalian</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="text-slate-600">Jumlah Buku:</div>
                    <div className="font-semibold">{detailPeminjamanData.length} buku</div>
                    
                    <div className="text-slate-600">Tanggal Kembali:</div>
                    <div className="font-semibold">
                      {format(new Date(), 'dd MMMM yyyy', { locale: id })}
                    </div>
                    
                    <div className="text-slate-600">Total Denda:</div>
                    <div className="font-semibold text-red-600">
                      Rp {calculateDenda().toLocaleString('id-ID')}
                    </div>
                    
                    <div className="text-slate-600">Status:</div>
                    <div className="font-semibold">
                      {terlambatHari > 0 ? 'Dengan Denda' : 'Tanpa Denda'}
                    </div>
                  </div>
                </div>
              </>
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
                disabled={createMutation.isPending || !selectedPeminjaman}
              >
                {createMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Memproses...
                  </>
                ) : (
                  'Proses Pengembalian'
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
            <AlertDialogTitle>Hapus Data Pengembalian?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini akan:
              <ul className="list-disc pl-5 mt-2 space-y-1">
                <li>Menghapus data pengembalian</li>
                <li>Menghapus data denda terkait (jika ada)</li>
                <li>Mengembalikan status peminjaman menjadi "dipinjam"</li>
                <li>Mengurangi stok buku yang tersedia</li>
              </ul>
              <p className="mt-3 text-red-600 font-medium">
                Tindakan ini tidak dapat dibatalkan dan akan mempengaruhi laporan!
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
                'Hapus Pengembalian'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
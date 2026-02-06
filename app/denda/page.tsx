'use client';

import React, { useState } from 'react';
import { supabase } from '@/lib/supabase'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import PageHeader from '@/components/shared/PageHeader';
import DataTable, { Column } from '@/components/shared/DataTable';
import StatusBadge from '@/components/shared/StatusBadge';
import { Coins, CheckCircle, Download, DollarSign, Calendar, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

/* =====================
   TYPE REAL DATABASE
===================== */
type DendaItem = {
  id: string;
  anggota_id: string;
  anggota_nama: string;
  peminjaman_id: string;
  pengembalian_id: string;
  jumlah: number;
  terlambat_hari: number;
  status: 'belum_dibayar' | 'sudah_dibayar';
  tanggal_bayar: string | null;
  created_at: string;
};

export default function Denda() {
  const [isPayDialogOpen, setIsPayDialogOpen] = useState(false);
  const [selectedDenda, setSelectedDenda] = useState<DendaItem | null>(null);
  const [search, setSearch] = useState('');

  const queryClient = useQueryClient();

  /* =====================
     REAL QUERY DARI DATABASE
  ===================== */
  const { data: denda = [], isLoading } = useQuery<DendaItem[]>({
    queryKey: ['denda'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('denda')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching denda:', error);
        toast.error('Gagal memuat data denda');
        return [];
      }
      return data as DendaItem[];
    },
  });

  /* =====================
     REAL MUTATION
  ===================== */
  const payMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('denda')
        .update({
          status: 'sudah_dibayar',
          tanggal_bayar: new Date().toISOString().split('T')[0]
        })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['denda'] });
      toast.success('Pembayaran denda berhasil dicatat');
      setIsPayDialogOpen(false);
      setSelectedDenda(null);
    },
    onError: (error: any) => {
      console.error('Pay denda error:', error);
      toast.error('Gagal mencatat pembayaran denda');
    }
  });

  const handlePayDialog = (dendaItem: DendaItem) => {
    setSelectedDenda(dendaItem);
    setIsPayDialogOpen(true);
  };

  const confirmPay = () => {
    if (!selectedDenda) return;
    payMutation.mutate(selectedDenda.id);
  };

  const filteredData = denda.filter((d) =>
    d.anggota_nama.toLowerCase().includes(search.toLowerCase()) ||
    d.id.toLowerCase().includes(search.toLowerCase())
  );

  const totalBelumDibayar = denda
    .filter((d) => d.status === 'belum_dibayar')
    .reduce((sum, d) => sum + d.jumlah, 0);

  const totalSudahDibayar = denda
    .filter((d) => d.status === 'sudah_dibayar')
    .reduce((sum, d) => sum + d.jumlah, 0);

  const downloadCSV = () => {
    const headers = ['ID', 'Anggota', 'Jumlah', 'Terlambat', 'Status', 'Tanggal Bayar'];
    const rows = filteredData.map((d) => [
      d.id,
      d.anggota_nama,
      d.jumlah,
      d.terlambat_hari,
      d.status,
      d.tanggal_bayar || '-',
    ]);

    const csvContent = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;',
    });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `laporan_denda_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast.success('Laporan berhasil diunduh');
  };

  const columns: Column<DendaItem>[] = [
    {
      header: 'ID',
      cell: (row: DendaItem) => (
        <span className="font-mono text-xs text-slate-500">
          {row.id.substring(0, 8)}...
        </span>
      ),
      width: '100px'
    },
    {
      header: 'Anggota',
      cell: (row: DendaItem) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center">
            <User className="w-4 h-4" />
          </div>
          <div>
            <p className="font-medium">{row.anggota_nama}</p>
            <p className="text-xs text-slate-500">
              {row.terlambat_hari} hari terlambat
            </p>
          </div>
        </div>
      )
    },
    {
      header: 'Jumlah Denda',
      cell: (row: DendaItem) => (
        <div className="flex items-center gap-2">
          <DollarSign className={`w-4 h-4 ${row.status === 'belum_dibayar' ? 'text-red-500' : 'text-emerald-500'}`} />
          <span className={`font-semibold ${row.status === 'belum_dibayar' ? 'text-red-600' : 'text-emerald-600'}`}>
            Rp {row.jumlah.toLocaleString('id-ID')}
          </span>
        </div>
      ),
      width: '150px'
    },
    {
      header: 'Status',
      cell: (row: DendaItem) => <StatusBadge status={row.status} />,
      width: '130px'
    },
    {
      header: 'Tanggal Bayar',
      cell: (row: DendaItem) =>
        row.tanggal_bayar ? (
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span className="text-sm">
              {format(parseISO(row.tanggal_bayar), 'dd MMM yyyy', { locale: id })}
            </span>
          </div>
        ) : (
          <span className="text-slate-400">-</span>
        ),
      width: '140px'
    },
    {
      header: 'Aksi',
      cell: (row: DendaItem) =>
        row.status === 'belum_dibayar' ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePayDialog(row)}
            className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
            disabled={payMutation.isPending}
          >
            <CheckCircle className="w-4 h-4 mr-1" />
            Bayar
          </Button>
        ) : (
          <span className="text-sm text-slate-400">Sudah dibayar</span>
        ),
      width: '100px'
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Data Denda"
        description="Kelola denda keterlambatan"
        icon={Coins}
      >
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-sm text-slate-500">Total Belum Dibayar</p>
            <p className="text-xl font-bold text-red-600">
              Rp {totalBelumDibayar.toLocaleString('id-ID')}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-500">Total Sudah Dibayar</p>
            <p className="text-xl font-bold text-emerald-600">
              Rp {totalSudahDibayar.toLocaleString('id-ID')}
            </p>
          </div>
          <Button variant="outline" onClick={downloadCSV}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </PageHeader>

      <DataTable
        columns={columns}
        data={filteredData}
        isLoading={isLoading}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama anggota atau ID..."
        emptyMessage="Belum ada data denda"
      />

      <Dialog open={isPayDialogOpen} onOpenChange={setIsPayDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Konfirmasi Pembayaran Denda</DialogTitle>
          </DialogHeader>

          {selectedDenda && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Anggota:</span>
                  <span className="font-medium">{selectedDenda.anggota_nama}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Terlambat:</span>
                  <span className="font-medium">
                    {selectedDenda.terlambat_hari} hari
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Status:</span>
                  <StatusBadge status={selectedDenda.status} />
                </div>
                <div className="pt-3 border-t border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 text-lg">Total Denda:</span>
                    <span className="font-bold text-red-600 text-xl">
                      Rp {selectedDenda.jumlah.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-slate-500">
                Apakah Anda yakin ingin mencatat pembayaran denda ini?
                <br />
                <span className="text-amber-600">Pastikan pembayaran telah diterima secara fisik.</span>
              </p>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsPayDialogOpen(false);
                setSelectedDenda(null);
              }}
              disabled={payMutation.isPending}
            >
              Batal
            </Button>
            <Button
              onClick={confirmPay}
              className="bg-emerald-600 hover:bg-emerald-700"
              disabled={payMutation.isPending}
            >
              {payMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Memproses...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Konfirmasi Bayar
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
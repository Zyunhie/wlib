'use client';

import React, { useState } from 'react';
import { supabase } from '@/lib/supabase'
import { useQuery } from '@tanstack/react-query';
import PageHeader from '@/components/shared/PageHeader';
import DataTable from '@/components/shared/DataTable';
import { FileText, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

/* =====================
   TYPE DEFINITION
===================== */
type LogAktivitasItem = {
  id: string;
  created_at: string;
  user_nama: string | null;
  role: string | null;
  aksi: string;
  modul: string;
  deskripsi: string | null;
  ref_table: string | null;
  ref_id: string | null;
};

export default function LogAktivitas() {
  const [search, setSearch] = useState('');

  const { data: logs = [], isLoading, error } = useQuery<LogAktivitasItem[]>({
    queryKey: ['logAktivitas'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('log_aktivitas')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching logs:', error);
        throw error;
      }

      return data || [];
    },
  });

  const filteredData = logs.filter(
    (l) =>
      l.deskripsi?.toLowerCase().includes(search.toLowerCase()) ||
      l.user_nama?.toLowerCase().includes(search.toLowerCase()) ||
      l.modul?.toLowerCase().includes(search.toLowerCase())
  );

  const downloadCSV = () => {
    if (filteredData.length === 0) {
      toast.warning('Tidak ada data untuk diunduh');
      return;
    }

    const headers = ['Tanggal', 'User', 'Role', 'Aksi', 'Modul', 'Deskripsi'];
    const rows = filteredData.map((l) => [
      l.created_at
        ? format(parseISO(l.created_at), 'dd/MM/yyyy HH:mm:ss')
        : '',
      l.user_nama || '-',
      l.role || '-',
      l.aksi,
      l.modul,
      l.deskripsi || '-',
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;',
    });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `log_aktivitas_${new Date()
      .toISOString()
      .split('T')[0]}.csv`;
    link.click();

    toast.success('Log berhasil diunduh');
  };

  const aksiColors: Record<string, string> = {
    login: 'bg-blue-50 text-blue-700 border-blue-200',
    logout: 'bg-slate-50 text-slate-700 border-slate-200',
    create: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    update: 'bg-amber-50 text-amber-700 border-amber-200',
    delete: 'bg-red-50 text-red-700 border-red-200',
    pinjam: 'bg-purple-50 text-purple-700 border-purple-200',
    kembali: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    bayar: 'bg-teal-50 text-teal-700 border-teal-200',
    default: 'bg-gray-50 text-gray-700 border-gray-200',
  };

  const columns = [
    {
      header: 'Tanggal',
      cell: (row: LogAktivitasItem) =>
        row.created_at ? (
          <div>
            <p className="font-medium">
              {format(parseISO(row.created_at), 'dd MMM yyyy', {
                locale: id,
              })}
            </p>
            <p className="text-xs text-slate-500">
              {format(parseISO(row.created_at), 'HH:mm:ss')}
            </p>
          </div>
        ) : (
          '-'
        ),
    },
    {
      header: 'User',
      cell: (row: LogAktivitasItem) => (
        <div>
          <p className="font-medium">{row.user_nama || '-'}</p>
          <p className="text-xs text-slate-500">{row.role || '-'}</p>
        </div>
      ),
    },
    {
      header: 'Aksi',
      cell: (row: LogAktivitasItem) => (
        <Badge 
          variant="outline" 
          className={`${aksiColors[row.aksi.toLowerCase()] || aksiColors.default}`}
        >
          {row.aksi}
        </Badge>
      ),
    },
    {
      header: 'Modul',
      cell: (row: LogAktivitasItem) => (
        <span className="font-medium text-slate-700">{row.modul}</span>
      ),
    },
    {
      header: 'Deskripsi',
      cell: (row: LogAktivitasItem) => (
        <span className="text-slate-600">{row.deskripsi || '-'}</span>
      ),
    },
  ];

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Log Aktivitas"
          description="Riwayat aktivitas sistem"
          icon={FileText}
        />
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600">Error memuat data log aktivitas</p>
          <p className="text-sm text-red-500 mt-2">
            {error instanceof Error ? error.message : 'Terjadi kesalahan'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Log Aktivitas"
        description="Riwayat aktivitas sistem"
        icon={FileText}
      >
        <Button variant="outline" onClick={downloadCSV} disabled={filteredData.length === 0}>
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </PageHeader>

      <DataTable
        columns={columns}
        data={filteredData}
        isLoading={isLoading}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari aktivitas, user, atau modul..."
        emptyMessage="Belum ada log aktivitas"
      />
    </div>
  );
}
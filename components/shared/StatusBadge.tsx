import { cn } from '@/lib/utils'

const variants: Record<string, string> = {
  aktif: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  nonaktif: 'bg-slate-50 text-slate-600 border-slate-200',
  dipinjam: 'bg-blue-50 text-blue-700 border-blue-200',
  dikembalikan: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  terlambat: 'bg-red-50 text-red-700 border-red-200',
  belum_dibayar: 'bg-amber-50 text-amber-700 border-amber-200',
  sudah_dibayar: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  siswa: 'bg-purple-50 text-purple-700 border-purple-200',
  guru: 'bg-indigo-50 text-indigo-700 border-indigo-200',
}

const labels: Record<string, string> = {
  aktif: 'Aktif',
  nonaktif: 'Nonaktif',
  dipinjam: 'Dipinjam',
  dikembalikan: 'Dikembalikan',
  terlambat: 'Terlambat',
  belum_dibayar: 'Belum Dibayar',
  sudah_dibayar: 'Sudah Dibayar',
  siswa: 'Siswa',
  guru: 'Guru',
}

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn(
      "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border",
      variants[status] || 'bg-slate-50 text-slate-600 border-slate-200'
    )}>
      {labels[status] || status}
    </span>
  )
}
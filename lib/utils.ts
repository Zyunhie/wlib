import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Tambahkan ini:
export function createPageUrl(page: string): string {
  const routes: Record<string, string> = {
    'Dashboard': '/',
    'Log Aktivitas': '/log-aktivitas',
    'Peminjaman': '/peminjaman',
    'Pengembalian': '/pengembalian',
    'Anggota': '/anggota',
    'Buku': '/buku',
    'Kategori': '/kategori',
    'Denda': '/denda',
    'Petugas': '/petugas',
    'Pengaturan': '/pengaturan',
  };
  return routes[page] || '/';
}

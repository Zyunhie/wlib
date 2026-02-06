"use client";

import React, { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import PageHeader from "@/components/shared/PageHeader";
import { IdCard, Printer, ArrowLeft, Library } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function KartuAnggota() {
  const searchParams = useSearchParams();
  const anggotaId = searchParams.get("id");
  const cardRef = useRef<HTMLDivElement>(null);
  const [isPrinting, setIsPrinting] = useState(false);

  const { data: anggota, isLoading } = useQuery({
    queryKey: ["anggota", anggotaId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("anggota")
        .select("*")
        .eq("id", anggotaId)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!anggotaId,
  });

  const { data: pengaturan = [] } = useQuery({
    queryKey: ["pengaturan"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pengaturan")
        .select("*");

      if (error) throw error;
      return data;
    },
  });

  const namaPerpus =
    pengaturan.find((p: any) => p.key === "nama_perpustakaan")?.value ||
    "Perpustakaan WLIB";

  const handlePrint = () => {
    setIsPrinting(true);
    
    // Buat window baru untuk print
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Kartu Anggota - ${anggota?.nama}</title>
            <style>
              /* Reset total untuk print */
              * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
              }
              
              body {
                margin: 0 !important;
                padding: 0 !important;
                display: flex;
                justify-content: center;
                align-items: center;
                min-height: 100vh;
                background: white;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              
              .card-container {
                width: 350px !important;
                height: 245px !important;
                background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%) !important;
                border-radius: 16px !important;
                padding: 20px !important;
                color: white !important;
                position: relative !important;
                overflow: hidden !important;
              }
              
              .card-header {
                display: flex;
                align-items: center;
                gap: 12px;
                margin-bottom: 16px;
              }
              
              .logo {
                width: 40px;
                height: 40px;
                background: linear-gradient(135deg, #fbbf24 0%, #d97706 100%) !important;
                border-radius: 12px;
                display: flex;
                align-items: center;
                justify-content: center;
              }
              
              .perpus-name {
                font-weight: bold;
                font-size: 18px;
                margin: 0;
                line-height: 1.2;
              }
              
              .perpus-subtitle {
                font-size: 12px;
                color: #94a3b8;
                margin: 0;
                line-height: 1.2;
              }
              
              .card-body {
                display: flex;
                gap: 16px;
                height: 96px;
              }
              
              .photo-container {
                width: 80px;
                height: 96px;
                background: #334155;
                border-radius: 8px;
                display: flex;
                align-items: center;
                justify-content: center;
                overflow: hidden;
                flex-shrink: 0;
              }
              
              .photo {
                width: 100%;
                height: 100%;
                object-fit: cover;
              }
              
              .initials {
                font-size: 32px;
                font-weight: bold;
                color: #64748b;
              }
              
              .info-container {
                flex: 1;
                display: flex;
                flex-direction: column;
                justify-content: center;
                gap: 4px;
              }
              
              .nama {
                font-weight: 600;
                font-size: 18px;
                margin: 0;
                line-height: 1.2;
              }
              
              .nis {
                color: #fbbf24 !important;
                font-family: monospace;
                font-size: 14px;
                margin: 0;
                line-height: 1.2;
              }
              
              .jenis, .kelas {
                font-size: 12px;
                color: #94a3b8;
                margin: 0;
                line-height: 1.2;
              }
              
              .card-footer {
                margin-top: 16px;
                padding-top: 12px;
                border-top: 1px solid #334155;
                display: flex;
                justify-content: space-between;
                align-items: center;
              }
              
              .id-text {
                font-size: 11px;
                color: #64748b;
                margin: 0;
              }
              
              .status {
                padding: 2px 8px;
                border-radius: 4px;
                font-size: 11px;
                font-weight: 500;
              }
              
              .status-aktif {
                background: rgba(34, 197, 94, 0.2) !important;
                color: #4ade80 !important;
              }
              
              .status-nonaktif {
                background: rgba(239, 68, 68, 0.2) !important;
                color: #f87171 !important;
              }
              
              /* Styles untuk print - sangat penting! */
              @media print {
                @page {
                  margin: 0 !important;
                  padding: 0 !important;
                  size: 350px 245px !important;
                }
                
                html, body {
                  margin: 0 !important;
                  padding: 0 !important;
                  width: 350px !important;
                  height: 245px !important;
                  background: transparent !important;
                }
                
                body {
                  display: flex !important;
                  justify-content: center !important;
                  align-items: center !important;
                  min-height: 245px !important;
                }
                
                .card-container {
                  width: 350px !important;
                  height: 245px !important;
                  margin: 0 auto !important;
                  box-shadow: none !important;
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                }
              }
            </style>
          </head>
          <body>
            <div class="card-container">
              <div class="card-header">
                <div class="logo">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>
                    <path d="M9 10h6"/>
                    <path d="M12 7v6"/>
                  </svg>
                </div>
                <div>
                  <p class="perpus-name">${namaPerpus}</p>
                  <p class="perpus-subtitle">Kartu Anggota</p>
                </div>
              </div>
              
              <div class="card-body">
                <div class="photo-container">
                  ${anggota?.foto_url 
                    ? `<img src="${anggota.foto_url}" alt="${anggota.nama}" class="photo" onerror="this.parentElement.innerHTML='<span class=\\'initials\\'>${anggota?.nama?.charAt(0) || 'A'}</span>'" />`
                    : `<span class="initials">${anggota?.nama?.charAt(0) || 'A'}</span>`
                  }
                </div>
                
                <div class="info-container">
                  <p class="nama">${anggota?.nama || ''}</p>
                  <p class="nis">${anggota?.nis_nip || ''}</p>
                  <p class="jenis">${anggota?.jenis === "siswa" ? "Siswa" : "Guru"}</p>
                  <p class="kelas">${anggota?.kelas_jabatan || ''}</p>
                </div>
              </div>
              
              <div class="card-footer">
                <p class="id-text">ID: ${anggota?.id?.slice(0, 8) || ''}</p>
                <div class="status ${anggota?.status === 'aktif' ? 'status-aktif' : 'status-nonaktif'}">
                  ${anggota?.status === 'aktif' ? 'AKTIF' : 'NONAKTIF'}
                </div>
              </div>
            </div>
            
            <script>
              // Fokus ke window dan langsung print
              window.onload = function() {
                // Tunggu sebentar untuk memastikan semua style dimuat
                setTimeout(() => {
                  window.print();
                  // Tunggu print selesai baru tutup window
                  setTimeout(() => {
                    window.close();
                  }, 500);
                }, 200);
              };
            </script>
          </body>
        </html>
      `);
      
      printWindow.document.close();
      
      // Handle ketika window ditutup
      printWindow.onbeforeunload = () => {
        setIsPrinting(false);
      };
    } else {
      // Fallback jika popup diblokir
      alert("Pop-up diblokir! Izinkan pop-up untuk mencetak kartu.");
      setIsPrinting(false);
    }
  };

  if (isLoading)
    return (
      <div className="p-8 text-center text-slate-500">Memuat...</div>
    );

  if (!anggota)
    return (
      <div className="p-8 text-center text-slate-500">
        Anggota tidak ditemukan
      </div>
    );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kartu Anggota"
        description="Cetak kartu anggota perpustakaan"
        icon={IdCard}
      >
        <Link href="/anggota">
          <button className="btn btn-outline transition-shadow hover:shadow-lg hover:shadow-black/40">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali
          </button>
        </Link>

        <button
          onClick={handlePrint}
          className="bg-gradient-to-r from-amber-500 to-amber-600 text-white px-4 py-2 rounded transition-shadow hover:shadow-lg hover:shadow-black/40"
          disabled={isPrinting}
        >
          <Printer className="w-4 h-4 mr-2" />
          {isPrinting ? "Mencetak..." : "Cetak"}
        </button>
      </PageHeader>

      {/* Preview kartu */}
      <div className="flex justify-center">
        <div
          id="card-print-area"
          ref={cardRef}
          className="w-[350px] h-[245px] bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-5 text-white shadow-xl"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center">
              <Library className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-lg">{namaPerpus}</h2>
              <p className="text-xs text-slate-400">Kartu Anggota</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-20 h-24 bg-slate-700 rounded-lg flex items-center justify-center">
              {anggota.foto_url ? (
                <img
                  src={anggota.foto_url}
                  alt={anggota.nama}
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                <span className="text-3xl font-bold text-slate-500">
                  {anggota.nama?.charAt(0)}
                </span>
              )}
            </div>

            <div className="flex-1 space-y-1">
              <p className="font-semibold text-lg">{anggota.nama}</p>
              <p className="text-amber-400 font-mono">{anggota.nis_nip}</p>
              <p className="text-sm text-slate-400">
                {anggota.jenis === "siswa" ? "Siswa" : "Guru"}
              </p>
              <p className="text-sm text-slate-400">
                {anggota.kelas_jabatan}
              </p>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-700 flex justify-between items-center">
            <p className="text-xs text-slate-500">
              ID: {anggota.id?.slice(0, 8)}
            </p>
            <div
              className={`px-2 py-1 rounded text-xs font-medium ${
                anggota.status === "aktif"
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-red-500/20 text-red-400"
              }`}
            >
              {anggota.status === "aktif" ? "AKTIF" : "NONAKTIF"}
            </div>
          </div>
        </div>
      </div>

      <div className="text-center text-sm text-slate-500 mt-4">
        <p>Klik tombol "Cetak" untuk mencetak kartu anggota ini</p>
        <p className="text-xs mt-1">Kartu akan dicetak dalam ukuran tepat 350x245px tanpa margin</p>
      </div>
    </div>
  );
}
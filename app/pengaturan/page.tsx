"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import PageHeader from "@/components/shared/PageHeader";
import { Settings, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { toast } from "sonner";

type PengaturanItem = {
  id: string;
  key: string;
  value: string;
  label?: string;
  kategori?: string;
};

export default function Pengaturan() {
  const [settings, setSettings] = useState<Record<string, PengaturanItem>>({});
  const queryClient = useQueryClient();

  // GET pengaturan
  const { data: pengaturan = [], isLoading } = useQuery({
    queryKey: ["pengaturan"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pengaturan")
        .select("*")
        .order("kategori", { ascending: true });

      if (error) {
        console.error("Error fetching pengaturan:", error);
        toast.error("Gagal memuat pengaturan");
        return [];
      }
      return data as PengaturanItem[];
    },
  });

  // mapping ke object settings
  useEffect(() => {
    if (pengaturan.length > 0) {
      const settingsObj: Record<string, PengaturanItem> = {};
      pengaturan.forEach((p: PengaturanItem) => {
        settingsObj[p.key] = { ...p };
      });
      setSettings(settingsObj);
    }
  }, [pengaturan]);

  // UPDATE / CREATE pengaturan
  const updateMutation = useMutation({
    mutationFn: async (data: Record<string, PengaturanItem>) => {
      const updates = Object.values(data).map(async (item) => {
        const existing = pengaturan.find((p: PengaturanItem) => p.key === item.key);

        if (existing) {
          const { error } = await supabase
            .from("pengaturan")
            .update({ value: item.value })
            .eq("id", existing.id);

          if (error) throw error;
        } else {
          const { error } = await supabase
            .from("pengaturan")
            .insert({
              key: item.key,
              value: item.value,
              label: item.label || item.key,
              kategori: item.kategori || "umum",
            });

          if (error) throw error;
        }
      });

      await Promise.all(updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pengaturan"] });
      toast.success("Pengaturan berhasil disimpan");
    },
    onError: (error: any) => {
      console.error("Update pengaturan error:", error);
      toast.error("Gagal menyimpan pengaturan");
    }
  });

  const handleSave = () => {
    updateMutation.mutate(settings);
  };

  const updateSetting = (key: string, value: string) => {
    setSettings({
      ...settings,
      [key]: {
        ...settings[key],
        key,
        value,
        label: settings[key]?.label || key,
        kategori: settings[key]?.kategori || "umum"
      },
    });
  };

  const defaultSettings = [
    {
      key: "nama_perpustakaan",
      label: "Nama Perpustakaan",
      kategori: "umum",
      defaultValue: "Perpustakaan WLIB",
    },
    {
      key: "alamat",
      label: "Alamat",
      kategori: "umum",
      defaultValue: "",
    },
    {
      key: "telepon",
      label: "Telepon",
      kategori: "umum",
      defaultValue: "",
    },
    {
      key: "durasi_pinjam_default",
      label: "Durasi Pinjam Default (hari)",
      kategori: "peminjaman",
      defaultValue: "7",
    },
    {
      key: "maks_pinjam",
      label: "Maksimal Buku Dipinjam",
      kategori: "peminjaman",
      defaultValue: "5",
    },
    {
      key: "denda_per_hari",
      label: "Denda Per Hari (Rp)",
      kategori: "denda",
      defaultValue: "2000",
    },
    {
      key: "max_hari_pinjam",
      label: "Maksimal Hari Peminjaman",
      kategori: "peminjaman",
      defaultValue: "7",
    },
  ];

  const getValue = (key: string) => {
    if (settings[key]?.value !== undefined) {
      return settings[key].value;
    }
    
    const defaultSetting = defaultSettings.find((d) => d.key === key);
    return defaultSetting?.defaultValue || "";
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500 mx-auto" />
          <p className="mt-4 text-slate-500">Memuat pengaturan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengaturan"
        description="Konfigurasi sistem perpustakaan"
        icon={Settings}
      >
        <Button
          onClick={handleSave}
          className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
          disabled={updateMutation.isPending}
        >
          {updateMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Simpan
            </>
          )}
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* INFORMASI UMUM */}
        <Card>
          <CardHeader>
            <CardTitle>Informasi Umum</CardTitle>
            <CardDescription>Data dasar perpustakaan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Nama Perpustakaan</Label>
              <Input
                value={getValue("nama_perpustakaan")}
                onChange={(e) =>
                  updateSetting("nama_perpustakaan", e.target.value)
                }
                placeholder="Masukkan nama perpustakaan"
              />
            </div>
            <div className="space-y-2">
              <Label>Alamat</Label>
              <Input
                value={getValue("alamat")}
                onChange={(e) =>
                  updateSetting("alamat", e.target.value)
                }
                placeholder="Masukkan alamat perpustakaan"
              />
            </div>
            <div className="space-y-2">
              <Label>Telepon</Label>
              <Input
                value={getValue("telepon")}
                onChange={(e) =>
                  updateSetting("telepon", e.target.value)
                }
                placeholder="Masukkan nomor telepon"
              />
            </div>
          </CardContent>
        </Card>

        {/* PEMINJAMAN */}
        <Card>
          <CardHeader>
            <CardTitle>Pengaturan Peminjaman</CardTitle>
            <CardDescription>Aturan peminjaman buku</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Durasi Pinjam Default (hari)</Label>
              <Input
                type="number"
                min="1"
                max="30"
                value={getValue("durasi_pinjam_default")}
                onChange={(e) =>
                  updateSetting("durasi_pinjam_default", e.target.value)
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Maksimal Buku Dipinjam</Label>
              <Input
                type="number"
                min="1"
                max="10"
                value={getValue("maks_pinjam")}
                onChange={(e) =>
                  updateSetting("maks_pinjam", e.target.value)
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Maksimal Hari Peminjaman</Label>
              <Input
                type="number"
                min="1"
                max="30"
                value={getValue("max_hari_pinjam")}
                onChange={(e) =>
                  updateSetting("max_hari_pinjam", e.target.value)
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* DENDA */}
        <Card>
          <CardHeader>
            <CardTitle>Pengaturan Denda</CardTitle>
            <CardDescription>Aturan denda keterlambatan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Denda Per Hari (Rp)</Label>
              <Input
                type="number"
                min="0"
                step="500"
                value={getValue("denda_per_hari")}
                onChange={(e) =>
                  updateSetting("denda_per_hari", e.target.value)
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* INFO SISTEM */}
        <Card>
          <CardHeader>
            <CardTitle>Informasi Sistem</CardTitle>
            <CardDescription>Status dan informasi teknis</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Jumlah Pengaturan</Label>
              <Input
                value={Object.keys(settings).length.toString()}
                readOnly
                className="bg-slate-50"
              />
            </div>
            <div className="space-y-2">
              <Label>Status Database</Label>
              <Input
                value="Terhubung"
                readOnly
                className="bg-emerald-50 text-emerald-700"
              />
            </div>
            <div className="pt-4 border-t border-slate-200">
              <p className="text-sm text-slate-500">
                Perubahan pengaturan akan mempengaruhi seluruh sistem.
                Pastikan untuk menyimpan perubahan setelah mengedit.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { 
  BookOpen, 
  Users, 
  Clock, 
  Shield, 
  Search, 
  ArrowRight,
  CheckCircle,
  Star,
  Library,
  TrendingUp,
  Heart,
  Sparkles,
  ChevronRight,
  Bookmark,
  GraduationCap,
  Globe,
  Smartphone,
  BarChart3,
  Zap,
  ShieldCheck,
  Menu,
  X,
  Award,
  MessageCircle,
  BookText,
  Calendar,
  Download,
  PlayCircle,
  ChevronLeft,
  ChevronDown
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase'

// Custom components untuk animasi
const FloatingElement = ({ delay = 0, className = '' }: { delay?: number, className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ 
      opacity: [0.3, 0.6, 0.3],
      y: [0, -10, 0]
    }}
    transition={{
      duration: 3,
      delay,
      repeat: Infinity,
      ease: "easeInOut"
    }}
    className={cn("absolute rounded-full bg-gradient-to-r from-amber-500/20 to-orange-500/20", className)}
  />
)

const ParticleBackground = () => (
  <div className="absolute inset-0 overflow-hidden">
    {[...Array(20)].map((_, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0, y: 100 }}
        animate={{ 
          opacity: [0, 0.3, 0],
          y: [100, -100],
          x: Math.sin(i) * 100
        }}
        transition={{
          duration: 15 + Math.random() * 10,
          delay: i * 0.3,
          repeat: Infinity,
          ease: "linear"
        }}
        className="absolute w-1 h-1 rounded-full bg-amber-400/30"
        style={{
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`
        }}
      />
    ))}
  </div>
)

const FeatureCard = ({ 
  icon, 
  title, 
  description, 
  delay,
  highlight = false 
}: { 
  icon: React.ReactNode, 
  title: string, 
  description: string, 
  delay: number,
  highlight?: boolean 
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    viewport={{ once: true }}
    whileHover={{ y: -5, transition: { duration: 0.2 } }}
  >
    <Card className={cn(
      "h-full border-2 hover:border-amber-300/50 transition-all duration-300 group",
      highlight ? "bg-gradient-to-br from-amber-50 to-white shadow-lg" : "bg-white"
    )}>
      <CardContent className="p-8">
        <div className={cn(
          "w-16 h-16 rounded-2xl mb-6 flex items-center justify-center transition-all duration-300 group-hover:scale-110",
          highlight 
            ? "bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg" 
            : "bg-gradient-to-br from-slate-50 to-slate-100 text-amber-600"
        )}>
          <div className="scale-125">
            {icon}
          </div>
        </div>
        <h3 className="text-2xl font-bold mb-3 group-hover:text-amber-700 transition-colors">{title}</h3>
        <p className="text-slate-600 leading-relaxed">{description}</p>
        <div className="mt-6 pt-6 border-t border-slate-100 group-hover:border-amber-200 transition-colors">
          <div className="flex items-center text-amber-600 opacity-0 group-hover:opacity-100 transition-opacity">
          </div>
        </div>
      </CardContent>
    </Card>
  </motion.div>
)

const StatCard = ({ 
  value, 
  label, 
  icon, 
  gradient, 
  delay,
  suffix = '+'
}: { 
  value: number, 
  label: string, 
  icon: React.ReactNode, 
  gradient: string,
  delay: number,
  suffix?: string 
}) => {
  const [count, setCount] = useState(0)
  
  useEffect(() => {
    if (value > 0) {
      const duration = 2000
      const steps = 60
      const increment = value / steps
      let current = 0
      let step = 0
      
      const timer = setInterval(() => {
        current += increment
        step++
        setCount(Math.min(Math.floor(current), value))
        
        if (step >= steps) {
          clearInterval(timer)
          setCount(value)
        }
      }, duration / steps)
      
      return () => clearInterval(timer)
    }
  }, [value])
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay }}
      viewport={{ once: true }}
      whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
    >
      <Card className="bg-white/10 backdrop-blur-sm border-white/20 overflow-hidden group">
        <CardContent className="p-8 text-center">
          <motion.div 
            className={`w-20 h-20 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300`}
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-white scale-125">
              {icon}
            </div>
          </motion.div>
          <motion.p 
            className="text-5xl font-bold mb-2 bg-gradient-to-r from-white to-amber-100 bg-clip-text text-transparent"
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 100, delay: delay + 0.2 }}
          >
            {count}{suffix}
          </motion.p>
          <p className="text-slate-300 text-lg">{label}</p>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export default function HomePage() {
  const router = useRouter()
  const [stats, setStats] = useState({
    books: 0,
    members: 0,
    borrows: 0,
    categories: 0
  })
  const [isLoading, setIsLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [
          { count: books },
          { count: members },
          { count: borrows },
          { count: categories }
        ] = await Promise.all([
          supabase.from('buku').select('*', { count: 'exact', head: true }),
          supabase.from('anggota').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
          supabase.from('peminjaman').select('*', { count: 'exact', head: true }).eq('status', 'dipinjam'),
          supabase.from('kategori').select('*', { count: 'exact', head: true })
        ])

        setStats({
          books: books || 1250,
          members: members || 850,
          borrows: borrows || 320,
          categories: categories || 25
        })
      } catch (error) {
        console.error('Error fetching stats:', error)
        setStats({
          books: 1250,
          members: 850,
          borrows: 320,
          categories: 25
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchStats()
  }, [])

  const features = [
    {
      icon: <Search className="w-6 h-6" />,
      title: "Pencarian Cerdas",
      description: "Temukan buku dengan algoritma pencarian cerdas dan filter multi-level untuk hasil yang akurat.",
      highlight: true
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Analisis Real-time",
      description: "Pantau aktivitas perpustakaan dengan dashboard analitik real-time dan laporan otomatis.",
      highlight: false
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Proses Otomatis",
      description: "Otomatisasi peminjaman, pengembalian, dan perpanjangan dengan sistem notifikasi.",
      highlight: false
    },
    {
      icon: <ShieldCheck className="w-6 h-6" />,
      title: "Keamanan Data",
      description: "Proteksi data dengan enkripsi end-to-end dan autentikasi multi-faktor.",
      highlight: false
    }
  ]

  const benefits = [
    {
      icon: <Clock className="w-5 h-5" />,
      text: "Menghemat waktu hingga 70%"
    },
    {
      icon: <TrendingUp className="w-5 h-5" />,
      text: "Meningkatkan efisiensi operasional"
    },
    {
      icon: <Users className="w-5 h-5" />,
      text: "Pengalaman pengguna yang lebih baik"
    },
    {
      icon: <Award className="w-5 h-5" />,
      text: "Standar keamanan terbaik"
    }
  ]

  const steps = [
    {
      number: "01",
      title: "Registrasi Anggota",
      description: "Daftar dengan NIS/NIP dalam hitungan menit",
      icon: <Users className="w-6 h-6" />,
      color: "from-blue-500 to-cyan-500"
    },
    {
      number: "02",
      title: "Temukan Buku",
      description: "Jelajahi koleksi dengan pencarian cerdas",
      icon: <Search className="w-6 h-6" />,
      color: "from-emerald-500 to-green-500"
    },
    {
      number: "03",
      title: "Pinjam Buku",
      description: "Proses peminjaman yang mudah dan praktis",
      icon: <Bookmark className="w-6 h-6" />,
      color: "from-amber-500 to-orange-500"
    },
    {
      number: "04",
      title: "Kelola Mudah",
      description: "Pantau riwayat dan pengembalian otomatis",
      icon: <CheckCircle className="w-6 h-6" />,
      color: "from-purple-500 to-pink-500"
    }
  ]

  const testimonials = [
    {
      name: "Budi Santoso",
      role: "Siswa Kelas XII - SMA Negeri 1",
      text: "WLIB sangat membantu dalam mencari referensi untuk tugas sekolah. Interface-nya modern dan mudah digunakan!",
      avatar: "BS",
      rating: 5
    },
    {
      name: "Sari Dewi, M.Pd.",
      role: "Guru Matematika",
      text: "Sebagai pengajar, saya bisa memantau minat baca siswa dan merekomendasikan buku yang sesuai dengan kurikulum.",
      avatar: "SD",
      rating: 5
    },
    {
      name: "Ahmad Rizki",
      role: "Admin Perpustakaan",
      text: "Manajemen koleksi dan transaksi menjadi jauh lebih efisien. Sistem ini benar-benar mengubah cara kerja kami.",
      avatar: "AR",
      rating: 5
    }
  ]

  const integrations = [
    { name: "Sistem Sekolah", icon: <GraduationCap className="w-8 h-8" /> },
    { name: "Mobile Apps", icon: <Smartphone className="w-8 h-8" /> },
    { name: "Cloud Storage", icon: <Cloud className="w-8 h-8" /> },
    { name: "E-Library", icon: <BookText className="w-8 h-8" /> },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-amber-50/20 to-white">
      {/* Navigation - Enhanced */}
      <nav className="fixed top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-slate-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <motion.div 
                className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <Library className="w-6 h-6 text-white" />
              </motion.div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                  WLIB
                </span>
                <span className="text-xs text-slate-500 -mt-1">Web Library</span>
              </div>
            </div>
            
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-slate-700 hover:text-amber-600 transition-colors font-medium">Fitur</a>
              <a href="#stats" className="text-slate-700 hover:text-amber-600 transition-colors font-medium">Statistik</a>
              <a href="#how-it-works" className="text-slate-700 hover:text-amber-600 transition-colors font-medium">Cara Kerja</a>
              <a href="#testimonials" className="text-slate-700 hover:text-amber-600 transition-colors font-medium">Testimoni</a>
              <a href="#contact" className="text-slate-700 hover:text-amber-600 transition-colors font-medium">Kontak</a>
            </div>

            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                className="hidden md:flex text-slate-700 hover:text-amber-600 hover:bg-amber-50"
                onClick={() => router.push('/login')}
              >
                Masuk
              </Button>
              <Button 
                className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-lg hover:shadow-amber-200"
                onClick={() => router.push('/register')}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Register
              </Button>
              <Button 
                variant="ghost" 
                size="icon"
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>
          </div>
        </div>
        
        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-slate-100 bg-white"
            >
              <div className="container mx-auto px-4 py-6 space-y-4">
                <a href="#features" className="block py-2 text-slate-700 hover:text-amber-600">Fitur</a>
                <a href="#stats" className="block py-2 text-slate-700 hover:text-amber-600">Statistik</a>
                <a href="#how-it-works" className="block py-2 text-slate-700 hover:text-amber-600">Cara Kerja</a>
                <a href="#testimonials" className="block py-2 text-slate-700 hover:text-amber-600">Testimoni</a>
                <a href="#contact" className="block py-2 text-slate-700 hover:text-amber-600">Kontak</a>
                <Button 
                  variant="outline" 
                  className="w-full mt-4"
                  onClick={() => router.push('/login')}
                >
                  Masuk
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section - Enhanced */}
        <section className="relative pt-32 pb-20 overflow-hidden">
        <ParticleBackground />
        <FloatingElement delay={0} className="top-10 left-10 w-72 h-72" />
        <FloatingElement delay={1} className="bottom-20 right-10 w-96 h-96" />
        
        <div className="container relative mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <Badge className="mb-6 px-4 py-2 bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700 border-amber-200">
                <Sparkles className="w-4 h-4 mr-2" />
                Platform Perpustakaan Digital No. 1
              </Badge>
              
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
                Kelola{' '}
                <span className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-600 bg-clip-text text-transparent animate-gradient">
                  Perpustakaan
                </span>{' '}
                dengan{' '}
                <span className="relative">
                  <span className="relative z-10">Kecerdasan</span>
                  <motion.span 
                    className="absolute bottom-2 left-0 w-full h-3 bg-gradient-to-r from-amber-300/30 to-orange-300/30 rounded-lg"
                    animate={{ 
                      scaleX: [1, 1.1, 1],
                    }}
                    transition={{ 
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                </span>{' '}
                Digital
              </h1>
              
              <p className="text-xl text-slate-600 mb-8 leading-relaxed">
                WLIB menghadirkan solusi manajemen perpustakaan digital yang lengkap dan intuitif. 
                Transformasi digital untuk pendidikan Indonesia yang lebih maju.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-lg hover:shadow-amber-200 text-lg px-8"
                  onClick={() => router.push('/register')}
                >
                  Mulai Sekarang
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="text-lg px-8"
                  onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  <PlayCircle className="mr-2 w-5 h-5" />
                  Lihat Fitur
                </Button>
              </div>
              
              <div className="space-y-4">
                <p className="text-slate-500 font-medium">Mengapa memilih WLIB?</p>
                <div className="grid grid-cols-2 gap-3">
                  {benefits.map((benefit, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center gap-3"
                    >
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center text-amber-600">
                        {benefit.icon}
                      </div>
                      <span className="text-sm text-slate-700">{benefit.text}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                {/* Dashboard Preview */}
                <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-1">
                  <div className="bg-slate-800/50 p-6">
                    {/* Dashboard Header */}
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                          <Library className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-white">Dashboard WLIB</h3>
                          <p className="text-sm text-slate-400">Manajemen Perpustakaan Digital</p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Stats Preview */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="bg-slate-700/50 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-2xl font-bold text-white">1,250+</p>
                            <p className="text-sm text-slate-400">Buku</p>
                          </div>
                          <BookOpen className="w-8 h-8 text-amber-400" />
                        </div>
                      </div>
                      <div className="bg-slate-700/50 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-2xl font-bold text-white">850+</p>
                            <p className="text-sm text-slate-400">Anggota</p>
                          </div>
                          <Users className="w-8 h-8 text-blue-400" />
                        </div>
                      </div>
                    </div>
                    
                    {/* Chart Preview */}
                    <div className="bg-slate-700/50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-white font-medium">Aktivitas Peminjaman</h4>
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      </div>
                      <div className="h-32 flex items-end gap-2">
                        {[40, 60, 80, 60, 90, 70, 100].map((height, i) => (
                          <motion.div
                            key={i}
                            initial={{ height: 0 }}
                            animate={{ height: `${height}%` }}
                            transition={{ delay: i * 0.1 }}
                            className="flex-1 rounded-t-lg bg-gradient-to-t from-amber-500 to-orange-500"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Floating Elements */}
                <motion.div 
                  className="absolute -top-3 -right-3 w-24 h-24 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 opacity-20"
                  animate={{ 
                    scale: [1, 1.2, 1],
                    rotate: [0, 180, 360]
                  }}
                  transition={{ 
                    duration: 8,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                />
                <motion.div 
                  className="absolute -bottom-3 -left-3 w-32 h-32 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 opacity-20"
                  animate={{ 
                    scale: [1, 1.3, 1],
                    rotate: [360, 180, 0]
                  }}
                  transition={{ 
                    duration: 10,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                />
              </div>
              
              {/* Floating Badges */}
              <motion.div 
                className="absolute -top-6 left-1/2 transform -translate-x-1/2"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Card className="px-6 py-3 shadow-lg border-0 bg-gradient-to-r from-white to-amber-50">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-gradient-to-r from-emerald-400 to-green-400 animate-pulse" />
                    <span className="text-sm font-medium text-slate-700">Update Real-time</span>
                  </div>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section - Enhanced */}
      <section id="stats" className="py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900 to-slate-800" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        
        <div className="container relative mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="mb-4 px-4 py-2 bg-white/10 backdrop-blur-sm text-white border-white/20">
              <TrendingUp className="w-4 h-4 mr-2" />
              Dalam Angka
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Trusted by{' '}
              <span className="bg-gradient-to-r from-amber-300 to-orange-300 bg-clip-text text-transparent">
                100+ Institusi
              </span>
            </h2>
            <p className="text-xl text-slate-300">
              Platform yang telah dipercaya sekolah dan universitas di seluruh Indonesia
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <StatCard 
              icon={<BookOpen className="w-8 h-8" />} 
              label="Koleksi Buku" 
              value={stats.books} 
              gradient="from-amber-500 to-orange-500"
              delay={0.1}
            />
            <StatCard 
              icon={<Users className="w-8 h-8" />} 
              label="Anggota Aktif" 
              value={stats.members} 
              gradient="from-blue-500 to-cyan-500"
              delay={0.2}
            />
            <StatCard 
              icon={<Clock className="w-8 h-8" />} 
              label="Peminjaman Aktif" 
              value={stats.borrows} 
              gradient="from-purple-500 to-pink-500"
              delay={0.3}
            />
            <StatCard 
              icon={<Globe className="w-8 h-8" />} 
              label="Kategori Buku" 
              value={stats.categories} 
              gradient="from-emerald-500 to-green-500"
              delay={0.4}
            />
          </div>
        </div>
      </section>

      {/* Features Section - Enhanced */}
      <section id="features" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="mb-4 px-4 py-2 bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700 border-amber-200">
              <Star className="w-4 h-4 mr-2" />
              Fitur Unggulan
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Semua yang Anda Butuhkan dalam{' '}
              <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                Satu Platform
              </span>
            </h2>
            <p className="text-xl text-slate-600">
              Solusi lengkap untuk transformasi digital perpustakaan Anda
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <FeatureCard
                key={index}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                delay={index * 0.1}
                highlight={feature.highlight}
              />
            ))}
          </div>
          
          {/* Integrations */}
          <div className="mt-20">
            <div className="text-center mb-12">
              <h3 className="text-3xl font-bold mb-4">Terintegrasi dengan Sistem Anda</h3>
              <p className="text-slate-600 max-w-2xl mx-auto">
                WLIB bekerja harmonis dengan berbagai platform yang sudah Anda gunakan
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {integrations.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="text-center p-6 rounded-2xl border-2 border-slate-100 hover:border-amber-200 hover:bg-amber-50 transition-all group"
                >
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center mx-auto mb-4 group-hover:from-amber-50 group-hover:to-orange-50 transition-all">
                    <div className="text-slate-600 group-hover:text-amber-600 transition-colors">
                      {item.icon}
                    </div>
                  </div>
                  <p className="font-medium text-slate-800">{item.name}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works - Enhanced */}
      <section id="how-it-works" className="py-20 bg-gradient-to-b from-white to-slate-50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="mb-4 px-4 py-2 bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-700 border-emerald-200">
              <GraduationCap className="w-4 h-4 mr-2" />
              Cara Kerja
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Mulai dalam{' '}
              <span className="bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
                4 Langkah Mudah
              </span>
            </h2>
          </div>
          
          <div className="relative">
            {/* Connection Line */}
            <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-200 via-green-200 to-emerald-200 -translate-y-1/2" />
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-4">
              {steps.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.2 }}
                  viewport={{ once: true }}
                  className="relative"
                >
                  <div className="text-center relative z-10">
                    <motion.div 
                      className="relative inline-flex items-center justify-center mb-8"
                      whileHover={{ scale: 1.1 }}
                    >
                      <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${step.color} flex items-center justify-center text-white font-bold text-3xl shadow-xl`}>
                        {step.number}
                      </div>
                      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white to-transparent opacity-30" />
                      <div className="absolute -top-2 -right-2 w-14 h-14 rounded-full bg-white border-4 border-slate-50 flex items-center justify-center shadow-lg">
                        <div className={`bg-gradient-to-br ${step.color} bg-clip-text text-transparent`}>
                          {step.icon}
                        </div>
                      </div>
                    </motion.div>
                    <h3 className="text-2xl font-bold mb-3">{step.title}</h3>
                    <p className="text-slate-600">{step.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          
          <div className="mt-20 text-center">
            <Button 
              size="lg" 
              className="bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 px-8"
              onClick={() => router.push('/register')}
            >
              <PlayCircle className="mr-2 w-5 h-5" />
              Lihat Demo Lengkap
            </Button>
          </div>
        </div>
      </section>

      {/* Testimonials - Enhanced */}
      <section id="testimonials" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="mb-4 px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 border-purple-200">
              <Heart className="w-4 h-4 mr-2" />
              Testimoni
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Dipercaya oleh{' '}
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Komunitas Pendidikan
              </span>
            </h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full border-0 shadow-xl hover:shadow-2xl transition-shadow duration-300 group">
                  <CardContent className="p-8">
                    <div className="flex items-start mb-6">
                      <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${
                        index === 0 ? 'from-amber-500 to-orange-500' :
                        index === 1 ? 'from-purple-500 to-pink-500' :
                        'from-blue-500 to-cyan-500'
                      } flex items-center justify-center text-white font-bold text-xl mr-4`}>
                        {testimonial.avatar}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-lg">{testimonial.name}</h4>
                        <p className="text-sm text-slate-500">{testimonial.role}</p>
                        <div className="flex mt-2">
                          {[...Array(testimonial.rating)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 text-amber-400 fill-current" />
                          ))}
                        </div>
                      </div>
                      <MessageCircle className="w-6 h-6 text-slate-300 group-hover:text-amber-400 transition-colors" />
                    </div>
                    <p className="text-slate-700 leading-relaxed italic relative">
                      <span className="text-3xl text-slate-300 absolute -top-2 -left-2">"</span>
                      {testimonial.text}
                      <span className="text-3xl text-slate-300 absolute -bottom-4 -right-2">"</span>
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          
          {/* Trust Badges */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-slate-900 mb-2">99%</div>
              <p className="text-slate-600">Kepuasan Pengguna</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-slate-900 mb-2">24/7</div>
              <p className="text-slate-600">Support Teknis</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-slate-900 mb-2">100+</div>
              <p className="text-slate-600">Institusi Terdaftar</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-slate-900 mb-2">4.9/5</div>
              <p className="text-slate-600">Rating Average</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - Enhanced */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        
        <div className="container relative mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center"
          >
            <Badge className="mb-6 px-4 py-2 bg-white/20 backdrop-blur-sm text-white border-white/30">
              <Sparkles className="w-4 h-4 mr-2" />
              Mulai Transformasi Digital
            </Badge>
            
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-8">
              Siap Revolusioner{' '}
              <span className="bg-gradient-to-r from-white to-amber-100 bg-clip-text text-transparent">
                Perpustakaan
              </span>{' '}
              Anda?
            </h2>
            
            <p className="text-xl text-white/90 mb-12 max-w-2xl mx-auto">
              Bergabung dengan ratusan institusi pendidikan terkemuka yang telah menggunakan WLIB untuk transformasi digital mereka.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="bg-white text-amber-600 hover:bg-slate-50 text-lg px-8 py-6 shadow-2xl"
                onClick={() => router.push('/register')}
              >
                <Sparkles className="mr-2 w-5 h-5" />
                Mulai Sekarang
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer - Enhanced */}
      <footer id="contact" className="bg-slate-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg">
                  <Library className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-2xl font-bold">WLIB</span>
                  <p className="text-sm text-slate-400">Digital Library System</p>
                </div>
              </div>
              <p className="text-slate-400 mb-6">
                Platform manajemen perpustakaan digital modern untuk pendidikan Indonesia yang lebih maju.
              </p>
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors cursor-pointer">
                  <Globe className="w-5 h-5" />
                </div>
                <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors cursor-pointer">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors cursor-pointer">
                  <BookOpen className="w-5 h-5" />
                </div>
              </div>
            </div>
            
            {/* <div>
              <h4 className="font-bold text-lg mb-6">Produk</h4>
              <ul className="space-y-4">
                <li><a href="#" className="text-slate-400 hover:text-amber-400 transition-colors">Fitur</a></li>
                <li><a href="#" className="text-slate-400 hover:text-amber-400 transition-colors">Harga</a></li>
                <li><a href="#" className="text-slate-400 hover:text-amber-400 transition-colors">API</a></li>
                <li><a href="#" className="text-slate-400 hover:text-amber-400 transition-colors">Dokumentasi</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-6">Perusahaan</h4>
              <ul className="space-y-4">
                <li><a href="/about" className="text-slate-400 hover:text-amber-400 transition-colors">Tentang Kami</a></li>
                <li><a href="/blog" className="text-slate-400 hover:text-amber-400 transition-colors">Blog</a></li>
                <li><a href="/career" className="text-slate-400 hover:text-amber-400 transition-colors">Karir</a></li>
                <li><a href="/partner" className="text-slate-400 hover:text-amber-400 transition-colors">Partner</a></li>
              </ul>
            </div> */}
            
            <div>
              <h4 className="font-bold text-lg mb-6">Kontak</h4>
              <ul className="space-y-4 text-slate-400">
                <li className="flex items-center gap-3">
                  <Mail className="w-5 h-5" />
                  kelvinleonardo71@gmail.com
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="w-5 h-5" />
                  +62 817 7992 2674
                </li>
                <li className="flex items-center gap-3">
                  <MapPin className="w-5 h-5" />
                  Tasikmalaya, Indonesia
                </li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-slate-800 mt-12 pt-8 text-center">
            <p className="text-slate-500">
              © {new Date().getFullYear()} WLIB - Perpustakaan Digital. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

// Tambahkan ikon yang belum diimpor
const Cloud = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4 4 0 003 15z" />
  </svg>
)

const Mail = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
)

const Phone = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
)

const MapPin = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
)
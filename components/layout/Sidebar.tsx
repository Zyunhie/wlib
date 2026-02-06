'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  BookOpen,
  HandHeart,
  RotateCcw,
  Coins,
  Settings,
  FileText,
  Tags,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Library,
  User,
  Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'

const menuItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Anggota', path: '/anggota', icon: Users },
  { name: 'Buku', path: '/buku', icon: BookOpen },
  { name: 'Kategori', path: '/kategori', icon: Tags },
  { name: 'Peminjaman', path: '/peminjaman', icon: HandHeart },
  { name: 'Pengembalian', path: '/pengembalian', icon: RotateCcw },
  { name: 'Denda', path: '/denda', icon: Coins },
  { name: 'Log Aktivitas', path: '/log-aktivitas', icon: FileText },
  { name: 'Pengaturan', path: '/pengaturan', icon: Settings },
]

interface UserData {
  id: string
  email: string
  nama: string
  role: string
  status: string
}

interface SidebarProps {
  isCollapsed: boolean
  onToggleCollapse: () => void
}

export default function Sidebar({ isCollapsed, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [user, setUser] = useState<UserData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Ambil data user yang sedang login
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setIsLoading(true)
        
        // 1. Dapatkan session dari Supabase Auth
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        
        if (sessionError) {
          console.error('Error getting session:', sessionError)
          return
        }

        if (!session?.user) {
          console.warn('No user session found')
          return
        }

        // 2. Ambil data user dari tabel petugas berdasarkan user.id
        const { data: userData, error: userError } = await supabase
          .from('petugas')
          .select('*')
          .eq('id', session.user.id)
          .single()

        if (userError) {
          console.error('Error fetching user data:', userError)
          
          // Fallback: jika user tidak ditemukan di tabel petugas, 
          // tampilkan data dari auth saja
          setUser({
            id: session.user.id,
            email: session.user.email || 'tidak diketahui',
            nama: session.user.user_metadata?.full_name || 'User',
            role: 'admin',
            status: 'aktif'
          })
          return
        }

        // 3. Set data user ke state
        if (userData) {
          setUser({
            id: userData.id,
            email: userData.email,
            nama: userData.nama,
            role: userData.role,
            status: userData.status
          })
        }

      } catch (error) {
        console.error('Error in fetchUserData:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserData()

    // Subscribe to auth changes (login/logout)
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          // Refresh user data ketika login
          const { data: userData } = await supabase
            .from('petugas')
            .select('*')
            .eq('id', session.user.id)
            .single()

          if (userData) {
            setUser({
              id: userData.id,
              email: userData.email,
              nama: userData.nama,
              role: userData.role,
              status: userData.status
            })
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null)
        }
      }
    )

    return () => {
      // Cleanup subscription
      authListener?.subscription.unsubscribe()
    }
  }, [])

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await supabase.auth.signOut()
      toast.success('Logout berhasil')
      router.push('/login')
      router.refresh() // Refresh halaman untuk clear semua state
    } catch (error) {
      console.error('Logout error:', error)
      toast.error('Logout gagal')
    } finally {
      setIsLoggingOut(false)
    }
  }

  // Fungsi untuk mendapatkan inisial dari nama
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2)
  }

  // Fungsi untuk mendapatkan warna berdasarkan role
  const getRoleColor = (role: string) => {
    switch (role?.toLowerCase()) {
      case 'admin':
        return 'bg-gradient-to-br from-purple-500 to-purple-600'
      case 'petugas':
        return 'bg-gradient-to-br from-blue-500 to-blue-600'
      default:
        return 'bg-gradient-to-br from-slate-500 to-slate-600'
    }
  }

  // Fungsi untuk mendapatkan teks role yang lebih user-friendly
  const getRoleText = (role: string) => {
    switch (role?.toLowerCase()) {
      case 'admin':
        return 'Administrator'
      case 'petugas':
        return 'Petugas Perpustakaan'
      default:
        return 'Pengguna'
    }
  }

  return (
    <aside 
      className={`
        fixed left-0 top-0 z-40 h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white 
        transition-all duration-300 ease-in-out
        ${isCollapsed ? 'w-20' : 'w-64'}
        flex flex-col shadow-xl
      `}
    >
      {/* Logo & Toggle */}
      <div className="flex items-center justify-between p-4 border-b border-slate-700/50">
        <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center w-full' : ''}`}>
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-md">
            <Library className="w-6 h-6" />
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              <h1 className="text-xl font-bold tracking-tight">WLIB</h1>
              <p className="text-xs text-slate-400 truncate">Web Library</p>
            </div>
          )}
        </div>
        
        {!isCollapsed && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-slate-400 hover:text-white hover:bg-slate-700/50 transition-colors"
            onClick={onToggleCollapse}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Toggle button untuk state collapsed */}
      {isCollapsed && (
        <div className="p-2 border-b border-slate-700/30 flex justify-center">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-slate-400 hover:text-white hover:bg-slate-700/50 transition-colors"
            onClick={onToggleCollapse}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Menu Items - Scrollbar disembunyikan tapi tetap bisa scroll */}
      <nav className="flex-1 space-y-1 p-4 overflow-y-auto scrollbar-hide hover:overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = pathname === item.path
          const Icon = item.icon
          
          return (
            <div 
              key={item.name} 
              className="relative group"
            >
              <Link href={item.path}>
                <div
                  className={`
                    flex items-center gap-3 rounded-lg px-3 py-3 transition-all duration-200
                    ${isCollapsed ? 'justify-center' : ''}
                    ${isActive
                      ? 'bg-gradient-to-r from-amber-500/20 to-amber-600/20 text-amber-300 border-l-4 border-amber-500'
                      : 'text-slate-300 hover:bg-slate-800/50 hover:text-white hover:border-l-4 hover:border-slate-600'
                    }
                  `}
                >
                  <Icon className={`
                    h-5 w-5 flex-shrink-0 transition-transform duration-200
                    ${isCollapsed ? '' : ''}
                    ${isActive ? 'text-amber-400' : 'text-slate-400 group-hover:text-white'}
                  `} />
                  
                  {!isCollapsed && (
                    <span className="font-medium truncate transition-all duration-200">{item.name}</span>
                  )}
                </div>
              </Link>

              {/* Tooltip untuk collapsed state */}
              {isCollapsed && (
                <div className="absolute left-full ml-2 px-3 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 pointer-events-none border border-slate-700">
                  {item.name}
                  <div className="absolute -left-1 top-1/2 transform -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-r-4 border-t-transparent border-b-transparent border-r-slate-800"></div>
                </div>
              )}
            </div>
          )
        })}
      </nav>

      {/* User Info & Logout */}
      <div className="border-t border-slate-700/50 p-4 space-y-3">
        {!isCollapsed ? (
          // Expanded state
          isLoading ? (
            <div className="flex items-center gap-3 p-2">
              <div className="w-10 h-10 rounded-full bg-slate-700 animate-pulse" />
              <div className="space-y-2 flex-1">
                <div className="h-3 bg-slate-700 rounded animate-pulse" />
                <div className="h-2 bg-slate-700 rounded animate-pulse w-3/4" />
              </div>
            </div>
          ) : user ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 border-2 border-slate-700 shadow-md">
                  <AvatarImage src="" />
                  <AvatarFallback className={`${getRoleColor(user.role)} text-white font-semibold`}>
                    {getInitials(user.nama)}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{user.nama}</p>
                  <p className="text-xs text-slate-400 truncate">{user.email}</p>
                  <Badge 
                    className={`
                      mt-1 text-xs px-1.5 py-0 h-5 border transition-all duration-200
                      ${user.role === 'admin' 
                        ? 'bg-purple-500/20 text-purple-300 border-purple-500/30 hover:bg-purple-500/30' 
                        : 'bg-blue-500/20 text-blue-300 border-blue-500/30 hover:bg-blue-500/30'
                      }
                    `}
                  >
                    {getRoleText(user.role)}
                  </Badge>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 p-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center shadow-inner">
                <User className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <p className="text-sm font-medium">Belum login</p>
                <p className="text-xs text-slate-400">Silakan login terlebih dahulu</p>
              </div>
            </div>
          )
        ) : (
          // Collapsed state
          <div className="flex justify-center">
            {isLoading ? (
              <div className="w-8 h-8 rounded-full bg-slate-700 animate-pulse" />
            ) : user ? (
              <div className="relative group">
                <Avatar className="h-8 w-8 border-2 border-slate-700 shadow-md">
                  <AvatarImage src="" />
                  <AvatarFallback className={`${getRoleColor(user.role)} text-white text-xs font-semibold`}>
                    {getInitials(user.nama)}
                  </AvatarFallback>
                </Avatar>
                
                {/* Tooltip untuk user info */}
                <div className="absolute left-full ml-2 px-3 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 pointer-events-none min-w-[200px] border border-slate-700">
                  <div className="space-y-1">
                    <p className="font-medium truncate">{user.nama}</p>
                    <p className="text-xs text-slate-300 truncate">{user.email}</p>
                    <Badge 
                      className={`
                        mt-1 text-xs px-1.5 py-0 h-5 border
                        ${user.role === 'admin' 
                          ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' 
                          : 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                        }
                      `}
                    >
                      {getRoleText(user.role)}
                    </Badge>
                  </div>
                  <div className="absolute -left-1 top-1/2 transform -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-r-4 border-t-transparent border-b-transparent border-r-slate-800"></div>
                </div>
              </div>
            ) : (
              <div className="relative group">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center shadow-inner">
                  <User className="w-4 h-4 text-slate-400" />
                </div>
                <div className="absolute left-full ml-2 px-3 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 pointer-events-none border border-slate-700">
                  <p>Belum login</p>
                  <p className="text-xs text-slate-300">Silakan login terlebih dahulu</p>
                  <div className="absolute -left-1 top-1/2 transform -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-r-4 border-t-transparent border-b-transparent border-r-slate-800"></div>
                </div>
              </div>
            )}
          </div>
        )}
        
        <Button
          variant="ghost"
          className={`
            w-full transition-all duration-200
            text-red-400 hover:bg-red-500/10 hover:text-red-300
            ${isCollapsed ? 'justify-center px-0 h-8' : 'justify-start'}
          `}
          onClick={handleLogout}
          disabled={isLoggingOut || !user}
        >
          {isLoggingOut ? (
            <>
              <Loader2 className={`h-4 w-4 animate-spin ${isCollapsed ? '' : 'mr-2'}`} />
              {!isCollapsed && 'Logging out...'}
            </>
          ) : (
            <>
              <LogOut className={`h-4 w-4 ${isCollapsed ? '' : 'mr-2'}`} />
              {!isCollapsed && 'Logout'}
            </>
          )}

          {/* Tooltip untuk logout button di state collapsed */}
          {isCollapsed && (
            <div className="absolute left-full ml-2 px-3 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 pointer-events-none border border-slate-700">
              Logout
              <div className="absolute -left-1 top-1/2 transform -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-r-4 border-t-transparent border-b-transparent border-r-slate-800"></div>
            </div>
          )}
        </Button>
      </div>
    </aside>
  )
}
import { supabase } from './supabase'

/**
 * Cek apakah email sudah terdaftar
 */
export async function isEmailRegistered(email: string): Promise<boolean> {
  try {
    // Coba sign in dengan password dummy untuk mengecek apakah user ada
    const { error } = await supabase.auth.signInWithPassword({
      email: email.toLowerCase(),
      password: 'DUMMY_PASSWORD_123!@#' // Password dummy
    })
    
    // Jika error bukan "Invalid login credentials", berarti email sudah terdaftar
    if (error && error.message !== 'Invalid login credentials') {
      return true
    }
    
    // Cek di tabel users jika ada
    const { data, error: queryError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email.toLowerCase())
      .single()
      
    if (!queryError && data) {
      return true
    }
    
    return false
  } catch (error) {
    console.error('Email check error:', error)
    return false
  }
}
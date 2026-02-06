import { supabase } from './supabase'

/**
 * Cek apakah email sudah terdaftar di auth
 */
export async function isEmailRegistered(email: string): Promise<boolean> {
  try {
    // Coba cari user dengan email ini
    const { data, error } = await supabase.auth.admin.listUsers()
    
    if (error) {
      console.error('Error checking email:', error)
      return false
    }
    
    const userExists = data.users.some(user => 
      user.email?.toLowerCase() === email.toLowerCase()
    )
    
    return userExists
  } catch (error) {
    console.error('Email check exception:', error)
    return false
  }
}

/**
 * Resend verification email
 */
export async function resendVerificationEmail(email: string): Promise<{success: boolean; message: string}> {
  try {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.toLowerCase(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    })
    
    if (error) {
      return {
        success: false,
        message: error.message
      }
    }
    
    return {
      success: true,
      message: 'Email verifikasi telah dikirim ulang!'
    }
  } catch (error: any) {
    return {
      success: false,
      message: error.message || 'Terjadi kesalahan'
    }
  }
}
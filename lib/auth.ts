import { supabase } from './supabase'

// EMAIL/PASSWORD LOGIN
export const signInEmail = async (email: string, password: string) => {
  return await supabase.auth.signInWithPassword({ email, password })
}

// GOOGLE LOGIN
export const signInGoogle = async () => {
  return await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  })
}

// LOGOUT
export const signOut = async () => {
  return await supabase.auth.signOut()
}

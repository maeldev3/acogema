// composables/useAuth.ts
export const useAuth = () => {
  const supabase = useSupabaseClient()
  const user = useSupabaseUser()
  const profile = useState<any>('profile', () => null)

  const fetchProfile = async () => {
    if (!user.value) return
    const { data } = await supabase
      .from('profiles')
      .select('*, lieu:lieux(*)')
      .eq('id', user.value.id)
      .single()
    profile.value = data
  }

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    await fetchProfile()
  }

  const register = async (email: string, password: string, fullName: string) => {
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: fullName } }
    })
    if (error) throw error
  }

  const logout = async () => {
    await supabase.auth.signOut()
    profile.value = null
    navigateTo('/auth/login')
  }

  const forgotPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`
    })
    if (error) throw error
  }

  const isAdmin = computed(() => profile.value?.role === 'admin')
  const isAgent = computed(() => ['admin', 'agent'].includes(profile.value?.role))
  const userLieuId = computed(() => profile.value?.lieu_id)

  return { user, profile, fetchProfile, login, register, logout, forgotPassword, isAdmin, isAgent, userLieuId }
}

import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', () => {
  const supabase = useSupabaseClient()
  const user = useSupabaseUser()

  // Profil utilisateur courant
  const profil = ref<any>(null)
  const profilLoaded = ref(false)

  const loadProfil = async () => {
    if (!user.value) return
    const { data } = await supabase
      .from('profils')
      .select('*, lieux(id, nom, tarif_bp, tarif_bs, agence, email, telephone, siege)')
      .eq('id', user.value.id)
      .single()
    profil.value = data
    profilLoaded.value = true
  }

  const isAdmin       = computed(() => profil.value?.role === 'admin')
  const isSuperviseur = computed(() => profil.value?.role === 'superviseur')
  const isAgent       = computed(() => profil.value?.role === 'agent')
  const monLieu       = computed(() => profil.value?.lieux || null)
  const monLieuId     = computed(() => profil.value?.lieu_id || null)

  // Toast notifications
  const toasts = ref<Array<{ id: number; type: 'success'|'error'|'info'; msg: string }>>([])
  let toastSeq = 0
  const toast = (msg: string, type: 'success'|'error'|'info' = 'info') => {
    const id = ++toastSeq
    toasts.value.push({ id, type, msg })
    setTimeout(() => { toasts.value = toasts.value.filter(t => t.id !== id) }, 3500)
  }

  return { profil, profilLoaded, loadProfil, isAdmin, isSuperviseur, isAgent, monLieu, monLieuId, toasts, toast }
})

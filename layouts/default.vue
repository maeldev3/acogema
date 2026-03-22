<template>
  <div class="min-h-screen bg-slate-50 flex">
    <!-- Sidebar -->
    <aside class="w-64 bg-white border-r border-slate-200 flex flex-col fixed h-full z-20 shadow-sm">

      <!-- Logo -->
      <div class="px-5 py-4 border-b border-slate-100">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-sm flex-shrink-0">
            <svg class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"/>
            </svg>
          </div>
          <div class="min-w-0">
            <h1 class="font-bold text-slate-800 text-sm leading-tight">ACOGEMA</h1>
            <p class="text-[10px] text-slate-400 font-medium truncate">Gestion de l'Eau</p>
          </div>
        </div>
      </div>

      <!-- Badge agence -->
      <div v-if="profil?.lieux" class="px-4 py-2 bg-gradient-to-r from-sky-50 to-blue-50 border-b border-sky-100">
        <p class="text-[9px] text-sky-500 font-bold uppercase tracking-widest">Agence</p>
        <p class="text-xs font-bold text-sky-800 truncate">{{ profil.lieux.nom }}</p>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 p-3 space-y-0.5 overflow-y-auto">
        <NuxtLink
          v-for="item in navItems" :key="item.path"
          :to="item.path"
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150"
          :class="isActive(item.path)
            ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-sm shadow-sky-200'
            : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'">
          <span v-html="item.icon" class="w-4 h-4 flex-shrink-0"></span>
          {{ item.label }}
        </NuxtLink>
      </nav>

      <!-- Utilisateur -->
      <div class="p-4 border-t border-slate-100">
        <NuxtLink to="/profil" class="flex items-center gap-3 mb-3 min-w-0 p-2 rounded-xl hover:bg-slate-50 transition-colors group">
          <div class="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center text-white font-bold text-xs flex-shrink-0 shadow-sm">
            {{ userInitial }}
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-xs font-semibold text-slate-800 truncate group-hover:text-water transition-colors">{{ userName }}</p>
            <p class="text-[10px] text-slate-400">{{ roleLabel }}</p>
          </div>
          <svg class="w-3 h-3 text-slate-300 group-hover:text-water flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/>
          </svg>
        </NuxtLink>
        <button
          @click="logout"
          class="w-full flex items-center gap-2 text-xs text-red-400 hover:text-red-600 hover:bg-red-50 px-2 py-1.5 rounded-lg transition-colors">
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
          </svg>
          Déconnexion
        </button>
      </div>
    </aside>

    <!-- Contenu -->
    <main class="ml-64 flex-1 min-h-screen">
      <div class="p-6 lg:p-8 max-w-screen-xl mx-auto">
        <slot />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
const supabase = useSupabaseClient()
const user     = useSupabaseUser()
const route    = useRoute()
const router   = useRouter()

const { data: profil } = await useAsyncData('profil-layout', async () => {
  if (!user.value) return null
  const { data } = await supabase.from('profils').select('*, lieux(nom)').eq('id', user.value.id).single()
  return data
})

const userName    = computed(() => profil.value ? `${profil.value.prenom||''} ${profil.value.nom||''}`.trim() || user.value?.email : user.value?.email || '')
const userInitial = computed(() => userName.value?.charAt(0)?.toUpperCase() || 'U')
const roleLabel   = computed(() => ({ admin:'Administrateur', superviseur:'Superviseur', agent:'Agent' }[profil.value?.role as string] || 'Agent'))
const isActive    = (p: string) => p === '/dashboard' ? route.path === p : route.path.startsWith(p)

const logout = async () => { await supabase.auth.signOut(); router.push('/login') }

const ico = {
  dashboard:  `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
  lieux:      `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><circle cx="12" cy="11" r="3"/></svg>`,
  clients:    `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>`,
  releves:    `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01"/></svg>`,
  factures:   `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>`,
  recap:      `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>`,
  users:      `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>`,
}

const navItems = computed(() => {
  const base = [
    { path: '/dashboard',      label: 'Tableau de bord', icon: ico.dashboard },
    { path: '/lieux',          label: 'Lieux',            icon: ico.lieux },
    { path: '/clients',        label: 'Clients',          icon: ico.clients },
    { path: '/releves',        label: 'Relevés',          icon: ico.releves },
    { path: '/factures',       label: 'Factures',         icon: ico.factures },
    { path: '/recapitulatifs', label: 'Récapitulatifs',   icon: ico.recap },
  ]
  if (['admin','superviseur'].includes(profil.value?.role as string)) {
    base.push({ path: '/utilisateurs', label: 'Utilisateurs', icon: ico.users })
  }
  return base
})
</script>

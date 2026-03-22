<template>
  <div>
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-slate-800">Tableau de bord</h1>
      <p class="text-slate-400 mt-1">{{ periodeLabel }}</p>
    </div>

    <!-- KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
      <div v-for="s in stats" :key="s.label" class="card flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" :class="s.bg">
          <span v-html="s.icon" class="w-6 h-6" :class="s.color"></span>
        </div>
        <div>
          <p class="text-2xl font-bold text-slate-800">{{ s.value }}</p>
          <p class="text-xs text-slate-400 mt-0.5">{{ s.label }}</p>
        </div>
      </div>
    </div>

    <!-- Dernières activités -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Factures récentes -->
      <div class="card">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-semibold text-slate-800">Dernières factures</h3>
          <NuxtLink to="/factures" class="text-xs text-water hover:underline">Voir tout →</NuxtLink>
        </div>
        <div v-if="!recentFactures?.length" class="text-center py-8 text-slate-400 text-sm">Aucune facture</div>
        <div v-else class="divide-y divide-slate-100">
          <div v-for="f in recentFactures" :key="f.id" class="flex items-center justify-between py-3">
            <div>
              <p class="text-sm font-medium text-slate-800">{{ f.clients?.nom }} {{ f.clients?.prenom }}</p>
              <p class="text-xs text-slate-400 font-mono">{{ f.numero_facture }}</p>
            </div>
            <div class="text-right">
              <p class="text-sm font-bold text-slate-800">{{ fmtAr(f.total_ttc) }}</p>
              <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full" :class="statutCls(f.statut)">{{ f.statut }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Relevés récents -->
      <div class="card">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-semibold text-slate-800">Derniers relevés</h3>
          <NuxtLink to="/releves" class="text-xs text-water hover:underline">Voir tout →</NuxtLink>
        </div>
        <div v-if="!recentReleves?.length" class="text-center py-8 text-slate-400 text-sm">Aucun relevé</div>
        <div v-else class="divide-y divide-slate-100">
          <div v-for="r in recentReleves" :key="r.id" class="flex items-center justify-between py-3">
            <div>
              <p class="text-sm font-medium text-slate-800">{{ r.clients?.nom }} {{ r.clients?.prenom }}</p>
              <p class="text-xs text-slate-400">{{ moisNom(r.mois) }} {{ r.annee }} — {{ r.lieux?.nom }}</p>
            </div>
            <div class="text-right">
              <p class="text-sm font-bold text-water">{{ r.consommation }} m³</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ middleware: 'auth', layout: 'default' })
const supabase = useSupabaseClient()

const moisNoms = ['','Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre']
const moisNom = (m) => moisNoms[m] || m
const now = new Date()
const periodeLabel = `${moisNom(now.getMonth()+1)} ${now.getFullYear()}`
const fmtAr = (v) => new Intl.NumberFormat('fr-MG').format(Math.round(v||0)) + ' Ar'
const statutCls = (s) => ({ 'émis':'bg-blue-100 text-blue-700','payé':'bg-green-100 text-green-700','en_retard':'bg-red-100 text-red-700','annulé':'bg-slate-100 text-slate-500' }[s]||'bg-slate-100 text-slate-500')

const { data: kpi } = await useAsyncData('kpi', async () => {
  const [c, r, f, p] = await Promise.all([
    supabase.from('clients').select('id', { count:'exact', head:true }).eq('actif', true),
    supabase.from('releves').select('id', { count:'exact', head:true }).eq('mois', now.getMonth()+1).eq('annee', now.getFullYear()),
    supabase.from('factures').select('id', { count:'exact', head:true }),
    supabase.from('factures').select('total_ttc').eq('statut', 'payé'),
  ])
  return { clients: c.count||0, releves: r.count||0, factures: f.count||0, recettes: (p.data||[]).reduce((s,x)=>s+(x.total_ttc||0),0) }
})

const { data: recentFactures } = await useAsyncData('rf', async () => { const { data } = await supabase.from('factures').select('*, clients(nom,prenom)').order('created_at',{ascending:false}).limit(6); return data||[] })
const { data: recentReleves  } = await useAsyncData('rr', async () => { const { data } = await supabase.from('releves').select('*, clients(nom,prenom), lieux(nom)').order('created_at',{ascending:false}).limit(6); return data||[] })

const stats = computed(() => [
  { label:'Clients actifs', value: kpi.value?.clients||0, bg:'bg-blue-50', color:'text-blue-600', icon:`<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>` },
  { label:`Relevés ${moisNom(now.getMonth()+1)}`, value: kpi.value?.releves||0, bg:'bg-green-50', color:'text-green-600', icon:`<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01"/></svg>` },
  { label:'Total factures', value: kpi.value?.factures||0, bg:'bg-amber-50', color:'text-amber-600', icon:`<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>` },
  { label:'Recettes (Ar)', value: fmtAr(kpi.value?.recettes||0), bg:'bg-sky-50', color:'text-sky-600', icon:`<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>` },
])
</script>

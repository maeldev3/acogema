<template>
  <div>
    <PageHeader title="Factures" :subtitle="`${total} factures`">
      <button v-if="selected.length" @click="showConfirmDel=true" class="btn-danger text-sm flex items-center gap-2">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
        Supprimer ({{ selected.length }})
      </button>
      <button v-if="selected.length" @click="exportPDFSel" :disabled="exporting" class="btn-secondary text-sm flex items-center gap-2">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
        {{ exporting ? 'Export...' : `PDF (${selected.length})` }}
      </button>
      <button @click="exportXlsx" class="btn-secondary text-sm flex items-center gap-2">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>
        Excel
      </button>
      <NuxtLink to="/factures/generer" class="btn-primary text-sm flex items-center gap-2">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
        Nouvelle facture
      </NuxtLink>
    </PageHeader>

    <!-- Filtres -->
    <FilterBar :slots="5" :has-active-filters="hasFilters" @reset="resetFilters">
      <input v-model="qSearch" type="text" placeholder="N° facture ou client…" class="input-field text-sm" />
      <select v-model="qLieu" class="input-field text-sm">
        <option value="">Tous les lieux</option>
        <option v-for="l in lieux" :key="l.id" :value="l.id">{{ l.nom }}</option>
      </select>
      <select v-model.number="qMois" class="input-field text-sm">
        <option :value="0">Tous les mois</option>
        <option v-for="m in MOIS.slice(1).map((l,i)=>({v:i+1,l}))" :key="m.v" :value="m.v">{{ m.l }}</option>
      </select>
      <input v-model.number="qAnnee" type="number" placeholder="Année" class="input-field text-sm" min="2020" />
      <select v-model="qStatut" class="input-field text-sm">
        <option value="">Tous statuts</option>
        <option value="émis">Émis</option>
        <option value="payé">Payé</option>
        <option value="en_retard">En retard</option>
        <option value="annulé">Annulé</option>
      </select>
    </FilterBar>

    <!-- Table -->
    <div class="card p-0 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="table-header border-b border-slate-200">
              <th class="px-4 py-3 w-10">
                <input type="checkbox" @change="e => selected = (e.target as HTMLInputElement).checked ? rows.map(f=>f.id) : []" :checked="rows.length > 0 && selected.length === rows.length" class="rounded border-slate-300"/>
              </th>
              <th class="px-4 py-3 text-left">N° Facture</th>
              <th class="px-4 py-3 text-left">Client</th>
              <th class="px-4 py-3 text-left">Lieu</th>
              <th class="px-4 py-3 text-left">Période</th>
              <th class="px-4 py-3 text-right">Conso (m³)</th>
              <th class="px-4 py-3 text-right">Total TTC</th>
              <th class="px-4 py-3 text-left">Statut</th>
              <th class="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="loading"><td colspan="9" class="py-12 text-center text-slate-400">
              <svg class="w-5 h-5 animate-spin mx-auto" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
            </td></tr>
            <tr v-else-if="!rows.length"><td colspan="9" class="py-12 text-center text-slate-400 text-sm">Aucune facture</td></tr>
            <tr v-else v-for="f in rows" :key="f.id" class="hover:bg-slate-50 transition-colors">
              <td class="px-4 py-3"><input type="checkbox" :value="f.id" v-model="selected" class="rounded border-slate-300"/></td>
              <td class="px-4 py-3 font-mono text-xs font-bold text-water">{{ f.numero_facture }}</td>
              <td class="px-4 py-3">
                <p class="font-medium text-slate-800">{{ f.clients?.nom }} {{ f.clients?.prenom }}</p>
                <p class="text-xs text-slate-400 font-mono">{{ f.clients?.ref_client }}</p>
              </td>
              <td class="px-4 py-3 text-xs text-slate-500">{{ f.lieux?.nom }}</td>
              <td class="px-4 py-3 text-xs text-slate-600 font-medium">{{ MOIS[f.mois] }} {{ f.annee }}</td>
              <td class="px-4 py-3 text-right font-medium text-water">{{ f.consommation }}</td>
              <td class="px-4 py-3 text-right font-bold text-slate-800">{{ fmtAr(f.total_ttc) }}</td>
              <td class="px-4 py-3">
                <select v-model="f.statut" @change="updateStatut(f)"
                  class="text-xs font-bold border-0 bg-transparent cursor-pointer focus:outline-none"
                  :class="stCls(f.statut)">
                  <option value="émis">émis</option>
                  <option value="payé">payé</option>
                  <option value="en_retard">en retard</option>
                  <option value="annulé">annulé</option>
                </select>
              </td>
              <td class="px-4 py-3">
                <div class="flex gap-1">
                  <button @click="openPreview(f)" class="p-1.5 text-slate-400 hover:text-water hover:bg-sky-50 rounded-lg transition-colors" title="Aperçu">
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                  </button>
                  <button @click="printOne(f.id)" class="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="PDF">
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
                  </button>
                  <button @click="toDelete=f.id; showConfirmDel=true" class="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <!-- Pagination -->
      <div class="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>{{ (pg-1)*pp+1 }}–{{ Math.min(pg*pp,total) }} sur {{ total }}</span>
        <div class="flex gap-2">
          <button @click="pg--" :disabled="pg===1" class="btn-secondary text-xs py-1 px-3 disabled:opacity-40">←</button>
          <button @click="pg++" :disabled="pg*pp>=total" class="btn-secondary text-xs py-1 px-3 disabled:opacity-40">→</button>
        </div>
      </div>
    </div>

    <!-- Aperçu -->
    <Teleport to="body">
      <div v-if="showPreview && previewData" class="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" @click.self="showPreview=false">
        <div class="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
          <FacturePreview :facture="previewData" @close="showPreview=false" @pdf="printOne(previewData.id)" />
        </div>
      </div>
    </Teleport>

    <!-- Confirmation suppression -->
    <ConfirmDialog
      v-model="showConfirmDel"
      type="danger"
      title="Confirmer la suppression"
      :message="toDelete ? 'Supprimer cette facture ?' : `Supprimer ${selected.length} facture(s) ?`"
      confirm-label="Supprimer"
      @confirm="handleDelete"
    />
  </div>
</template>

<script setup lang="ts">
import FacturePreview from '~/components/FacturePreview.vue'
import FilterBar     from '~/components/ui/FilterBar.vue'
import PageHeader    from '~/components/ui/PageHeader.vue'
import ConfirmDialog from '~/components/ui/ConfirmDialog.vue'

definePageMeta({ middleware: 'auth', layout: 'default' })

const supabase = useSupabaseClient()
const { success: toastOk, error: toastErr } = useToast()
const { MOIS, fmtAr } = await import('~/composables/useFacture')
const { exportFacturePDF, exportFacturesPDF, exportToExcel } = useExport()

const stCls = (s: string) => ({
  'émis':     'text-blue-600',
  'payé':     'text-green-600',
  'en_retard':'text-red-600',
  'annulé':   'text-slate-400',
}[s] || 'text-slate-500')

// État
const selected = ref<string[]>([])
const qSearch = ref(''); const qLieu = ref(''); const qMois = ref(0)
const qAnnee = ref<number|''>(''); const qStatut = ref('')
const pg = ref(1); const pp = 20; const total = ref(0)
const loading  = ref(false)
const exporting = ref(false)
const showPreview = ref(false); const previewData = ref<any>(null)
const showConfirmDel = ref(false); const toDelete = ref<string|null>(null)

const hasFilters = computed(() => !!(qSearch.value || qLieu.value || qMois.value || qAnnee.value || qStatut.value))
const resetFilters = () => { qSearch.value=''; qLieu.value=''; qMois.value=0; qAnnee.value=''; qStatut.value='' }

const { data: lieux } = await useAsyncData('lieux-fac', async () => {
  const { data } = await supabase.from('lieux').select('id,nom').order('nom')
  return data || []
})

const { data: rows, refresh } = await useAsyncData('factures', async () => {
  loading.value = true
  let q = supabase.from('factures')
    .select('*, clients(nom,prenom,ref_client), lieux(nom)', { count: 'exact' })
  if (qSearch.value) q = q.or(`numero_facture.ilike.%${qSearch.value}%`)
  if (qLieu.value)   q = q.eq('lieu_id', qLieu.value)
  if (qMois.value)   q = q.eq('mois', qMois.value)
  if (qAnnee.value)  q = q.eq('annee', qAnnee.value)
  if (qStatut.value) q = q.eq('statut', qStatut.value)
  q = q.order('created_at', { ascending: false }).range((pg.value-1)*pp, pg.value*pp-1)
  const { data, count } = await q
  total.value = count || 0
  loading.value = false
  return (data || []) as any[]
}, { watch: [qSearch, qLieu, qMois, qAnnee, qStatut, pg] })

const updateStatut = async (f: any) => {
  await supabase.from('factures').update({ statut: f.statut }).eq('id', f.id)
  toastOk(`Statut mis à jour : ${f.statut}`)
}

const openPreview = async (f: any) => {
  const { data } = await supabase.from('factures').select('*, clients(*), lieux(*)').eq('id', f.id).single()
  previewData.value = data; showPreview.value = true
}

const printOne = async (id: string) => {
  const { data } = await supabase.from('factures').select('*, clients(*), lieux(*)').eq('id', id).single()
  if (data) await exportFacturePDF(data)
}

const exportPDFSel = async () => {
  exporting.value = true
  const toExport: any[] = []
  for (const id of selected.value) {
    const { data } = await supabase.from('factures').select('*, clients(*), lieux(*)').eq('id', id).single()
    if (data) toExport.push(data)
  }
  if (toExport.length === 1) await exportFacturePDF(toExport[0])
  else await exportFacturesPDF(toExport)
  exporting.value = false
}

const handleDelete = async () => {
  if (toDelete.value) {
    await supabase.from('factures').delete().eq('id', toDelete.value)
    toDelete.value = null
  } else {
    await supabase.from('factures').delete().in('id', selected.value)
    selected.value = []
  }
  toastOk('Suppression effectuée')
  await refresh()
}

const exportXlsx = async () => {
  const { data } = await supabase.from('factures').select('numero_facture,mois,annee,categorie,consommation,prix_unitaire,consommation_ht,redevance_renouvellement,redevance_assainissement,redevance_branchement_social,taxe_communale,compte_commun,location_compteur,sur_consommation_montant,total_ttc,statut,clients(nom,prenom,ref_client),lieux(nom)')
  const rows_xl = (data || []).map((f: any) => ({
    'N° Facture':   f.numero_facture,
    'Client':       `${f.clients?.nom} ${f.clients?.prenom}`,
    'Réf Client':   f.clients?.ref_client,
    'Lieu':         f.lieux?.nom,
    'Mois':         f.mois,
    'Année':        f.annee,
    'Catégorie':    f.categorie,
    'Conso m³':     f.consommation,
    'P.U. Ar':      f.prix_unitaire,
    'Conso HT':     f.consommation_ht,
    'Rdev. renouvellmt': f.redevance_renouvellement,
    'Rdev. assainissmt': f.redevance_assainissement,
    'Rdev. branch.soc':  f.redevance_branchement_social,
    'Taxe communale':    f.taxe_communale,
    'Cpt commun':        f.compte_commun,
    'Location':          f.location_compteur,
    'Sur-conso':         f.sur_consommation_montant,
    'Total TTC':         f.total_ttc,
    'Statut':            f.statut,
  }))
  await exportToExcel(rows_xl, 'factures_acogema', 'Factures')
}
</script>

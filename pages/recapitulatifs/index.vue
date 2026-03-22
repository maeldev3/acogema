<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3 mb-8">
      <div>
        <h1 class="text-2xl font-bold text-slate-800">Récapitulatifs</h1>
        <p class="text-slate-400 mt-1">Synthèse mensuelle par lieu — sans colonne statut</p>
      </div>
      <div class="flex gap-2">
        <button @click="exportXlsx" class="btn-secondary flex items-center gap-2 text-sm">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>
          Export Excel
        </button>
      </div>
    </div>

    <!-- Filtres -->
    <div class="card mb-5 p-4">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <select v-model="qLieu" class="input-field text-sm">
          <option value="">Tous les lieux</option>
          <option v-for="l in lieux" :key="l.id" :value="l.id">{{ l.nom }}</option>
        </select>
        <select v-model.number="qMois" class="input-field text-sm">
          <option :value="0">Tous les mois</option>
          <option v-for="m in MOIS.slice(1).map((l,i)=>({v:i+1,l}))" :key="m.v" :value="m.v">{{ m.l }}</option>
        </select>
        <input v-model.number="qAnnee" type="number" placeholder="Année" class="input-field text-sm" min="2020" />
        <select v-model="qCat" class="input-field text-sm">
          <option value="">BP + BS</option>
          <option value="BP">BP seulement</option>
          <option value="BS">BS seulement</option>
        </select>
      </div>
    </div>

    <!-- Résumé KPI -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div class="card p-4 text-center">
        <p class="text-2xl font-bold text-slate-800">{{ rows.length }}</p>
        <p class="text-xs text-slate-400 mt-1">Factures</p>
      </div>
      <div class="card p-4 text-center">
        <p class="text-2xl font-bold text-water">{{ totalConso.toFixed(2) }}</p>
        <p class="text-xs text-slate-400 mt-1">m³ consommés</p>
      </div>
      <div class="card p-4 text-center">
        <p class="text-xl font-bold text-slate-800">{{ fmtAr(totalHT) }}</p>
        <p class="text-xs text-slate-400 mt-1">Consommation HT</p>
      </div>
      <div class="card p-4 text-center bg-sky-50 border-sky-200">
        <p class="text-xl font-bold text-water">{{ fmtAr(totalTTC) }}</p>
        <p class="text-xs text-sky-400 mt-1 font-semibold">TOTAL TTC</p>
      </div>
    </div>

    <!-- Tableau taxes -->
    <div class="card mb-6">
      <h3 class="font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <svg class="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z"/></svg>
        Détail des taxes perçues
        <span class="text-xs font-normal text-slate-400 ml-1">(clients solvables uniquement)</span>
      </h3>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="table-header border-b border-slate-200">
              <th class="px-4 py-3 text-left">Désignation</th>
              <th class="px-4 py-3 text-left">Taux</th>
              <th class="px-4 py-3 text-right">Montant total (Ar)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr class="hover:bg-slate-50"><td class="px-4 py-3">Redevance fond de renouvellement</td><td class="px-4 py-3 text-slate-400">2%</td><td class="px-4 py-3 text-right font-mono">{{ fmtAr(sumField('redevance_renouvellement')) }}</td></tr>
            <tr class="hover:bg-slate-50"><td class="px-4 py-3">Redevance assainissement des eaux usées</td><td class="px-4 py-3 text-slate-400">2%</td><td class="px-4 py-3 text-right font-mono">{{ fmtAr(sumField('redevance_assainissement')) }}</td></tr>
            <tr class="hover:bg-slate-50"><td class="px-4 py-3">Redevance branchement social</td><td class="px-4 py-3 text-slate-400">2%</td><td class="px-4 py-3 text-right font-mono">{{ fmtAr(sumField('redevance_branchement_social')) }}</td></tr>
            <tr class="hover:bg-slate-50"><td class="px-4 py-3">Taxe communale</td><td class="px-4 py-3 text-slate-400">6%</td><td class="px-4 py-3 text-right font-mono">{{ fmtAr(sumField('taxe_communale')) }}</td></tr>
            <tr class="hover:bg-slate-50"><td class="px-4 py-3">Compte commun (extension réseau)</td><td class="px-4 py-3 text-slate-400">2%</td><td class="px-4 py-3 text-right font-mono">{{ fmtAr(sumField('compte_commun')) }}</td></tr>
            <tr class="hover:bg-slate-50"><td class="px-4 py-3">Sur-consommation</td><td class="px-4 py-3 text-slate-400">20% (BP > 10m³)</td><td class="px-4 py-3 text-right font-mono">{{ fmtAr(sumField('sur_consommation_montant')) }}</td></tr>
            <tr class="hover:bg-slate-50"><td class="px-4 py-3">Location compteurs</td><td class="px-4 py-3 text-slate-400">variable</td><td class="px-4 py-3 text-right font-mono">{{ fmtAr(sumField('location_compteur')) }}</td></tr>
            <tr class="bg-sky-50 font-bold"><td class="px-4 py-3 text-slate-800">TOTAL TAXES + REDEVANCES</td><td></td><td class="px-4 py-3 text-right text-water">{{ fmtAr(totalTaxes) }}</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Tableau récapitulatif clients (SANS colonne statut) -->
    <div class="card p-0 overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 class="font-semibold text-slate-800">Détail par client</h3>
        <span class="text-xs text-slate-400">{{ rows.length }} entrées</span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="table-header border-b border-slate-200">
              <th class="px-4 py-3 text-left">N° Facture</th>
              <th class="px-4 py-3 text-left">Client</th>
              <th class="px-4 py-3 text-left">Lieu</th>
              <th class="px-4 py-3 text-left">Période</th>
              <th class="px-4 py-3 text-left">Cat.</th>
              <th class="px-4 py-3 text-right">Conso (m³)</th>
              <th class="px-4 py-3 text-right">Conso HT</th>
              <th class="px-4 py-3 text-right">Taxes</th>
              <th class="px-4 py-3 text-right">Total TTC</th>
              <!-- Pas de colonne STATUT per spec -->
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="!rows.length">
              <td colspan="9" class="text-center py-12 text-slate-400">Aucune donnée pour ces filtres</td>
            </tr>
            <tr v-for="f in rows" :key="f.id" class="hover:bg-slate-50 transition-colors">
              <td class="px-4 py-3 font-mono text-xs font-bold text-water">{{ f.numero_facture }}</td>
              <td class="px-4 py-3">
                <p class="font-medium text-slate-800">{{ f.clients?.nom }} {{ f.clients?.prenom }}</p>
                <p class="text-xs text-slate-400 font-mono">{{ f.clients?.ref_client }}</p>
              </td>
              <td class="px-4 py-3 text-xs text-slate-500">{{ f.lieux?.nom }}</td>
              <td class="px-4 py-3 text-xs text-slate-600">{{ MOIS[f.mois] }} {{ f.annee }}</td>
              <td class="px-4 py-3">
                <span :class="f.categorie==='BP'?'badge-bp':'badge-bs'">{{ f.categorie }}</span>
              </td>
              <td class="px-4 py-3 text-right font-medium text-water">{{ f.consommation }}</td>
              <td class="px-4 py-3 text-right font-mono text-slate-600">{{ fmtAr(f.consommation_ht) }}</td>
              <td class="px-4 py-3 text-right font-mono text-slate-500 text-xs">
                {{ fmtAr(taxesRow(f)) }}
              </td>
              <td class="px-4 py-3 text-right font-bold text-slate-800">{{ fmtAr(f.total_ttc) }}</td>
            </tr>
          </tbody>
          <tfoot v-if="rows.length">
            <tr class="bg-slate-50 font-bold border-t-2 border-slate-300">
              <td colspan="5" class="px-4 py-3 text-slate-600 text-sm">TOTAUX</td>
              <td class="px-4 py-3 text-right text-water">{{ totalConso.toFixed(2) }}</td>
              <td class="px-4 py-3 text-right font-mono">{{ fmtAr(totalHT) }}</td>
              <td class="px-4 py-3 text-right font-mono">{{ fmtAr(totalTaxes) }}</td>
              <td class="px-4 py-3 text-right text-water">{{ fmtAr(totalTTC) }}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <!-- Pagination -->
      <div class="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>{{ (pg-1)*pp+1 }}–{{ Math.min(pg*pp, total) }} sur {{ total }}</span>
        <div class="flex gap-2">
          <button @click="pg--" :disabled="pg===1" class="btn-secondary text-xs py-1 px-3">←</button>
          <button @click="pg++" :disabled="pg*pp>=total" class="btn-secondary text-xs py-1 px-3">→</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth', layout: 'default' })
const supabase = useSupabaseClient()

const MOIS = ['','Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre']
const fmtAr = (v: number) => new Intl.NumberFormat('fr-MG').format(Math.round(v||0)) + ' Ar'

const qLieu   = ref('')
const qMois   = ref(0)
const qAnnee  = ref(new Date().getFullYear())
const qCat    = ref('')
const pg      = ref(1)
const pp      = 50
const total   = ref(0)

const { data: lieux } = await useAsyncData('lieux-recap', async () => {
  const { data } = await supabase.from('lieux').select('id,nom').order('nom')
  return data || []
})

const { data: rows, refresh } = await useAsyncData('recap', async () => {
  let q = supabase
    .from('factures')
    .select(`
      id, numero_facture, mois, annee, categorie, consommation,
      consommation_ht, redevance_renouvellement, redevance_assainissement,
      redevance_branchement_social, taxe_communale, compte_commun,
      location_compteur, sur_consommation_montant, total_ttc,
      clients(nom, prenom, ref_client), lieux(nom)
    `, { count: 'exact' })

  if (qLieu.value)  q = q.eq('lieu_id', qLieu.value)
  if (qMois.value)  q = q.eq('mois', qMois.value)
  if (qAnnee.value) q = q.eq('annee', qAnnee.value)
  if (qCat.value)   q = q.eq('categorie', qCat.value)

  q = q.order('annee', { ascending: false })
       .order('mois',  { ascending: false })
       .order('lieux(nom)')
       .range((pg.value-1)*pp, pg.value*pp-1)

  const { data, count } = await q
  total.value = count || 0
  return (data || []) as any[]
}, { watch: [qLieu, qMois, qAnnee, qCat, pg] })

// Agrégations
const totalConso  = computed(() => (rows.value||[]).reduce((s,f) => s + (f.consommation||0), 0))
const totalHT     = computed(() => (rows.value||[]).reduce((s,f) => s + (f.consommation_ht||0), 0))
const totalTTC    = computed(() => (rows.value||[]).reduce((s,f) => s + (f.total_ttc||0), 0))
const sumField    = (field: string) => (rows.value||[]).reduce((s,f) => s + (f[field]||0), 0)
const totalTaxes  = computed(() =>
  sumField('redevance_renouvellement') +
  sumField('redevance_assainissement') +
  sumField('redevance_branchement_social') +
  sumField('taxe_communale') +
  sumField('compte_commun') +
  sumField('sur_consommation_montant') +
  sumField('location_compteur')
)
const taxesRow = (f: any) =>
  (f.redevance_renouvellement||0) + (f.redevance_assainissement||0) +
  (f.redevance_branchement_social||0) + (f.taxe_communale||0) +
  (f.compte_commun||0) + (f.sur_consommation_montant||0) + (f.location_compteur||0)

// Export Excel complet
const exportXlsx = async () => {
  const { utils, writeFile } = await import('xlsx')
  // Charger toutes les données sans pagination
  let q = supabase.from('factures').select(`
    numero_facture, mois, annee, categorie, consommation, prix_unitaire,
    consommation_ht, redevance_renouvellement, redevance_assainissement,
    redevance_branchement_social, taxe_communale, compte_commun,
    location_compteur, sur_consommation_montant, total_ttc,
    clients(nom, prenom, ref_client), lieux(nom)
  `)
  if (qLieu.value)  q = q.eq('lieu_id', qLieu.value)
  if (qMois.value)  q = q.eq('mois', qMois.value)
  if (qAnnee.value) q = q.eq('annee', qAnnee.value)
  if (qCat.value)   q = q.eq('categorie', qCat.value)
  q = q.order('annee', { ascending: false }).order('mois', { ascending: false })

  const { data } = await q
  const rows_xl = (data||[]).map((f: any) => ({
    'N° Facture':        f.numero_facture,
    'Client':            `${f.clients?.nom} ${f.clients?.prenom}`,
    'Réf Client':        f.clients?.ref_client,
    'Lieu':              f.lieux?.nom,
    'Mois':              f.mois,
    'Année':             f.annee,
    'Catégorie':         f.categorie,
    'Conso (m³)':        f.consommation,
    'P.U. (Ar)':         f.prix_unitaire,
    'Conso HT':          f.consommation_ht,
    'Rdev. renouvellmt': f.redevance_renouvellement,
    'Rdev. assainissmt': f.redevance_assainissement,
    'Rdev. branch. soc': f.redevance_branchement_social,
    'Taxe communale':    f.taxe_communale,
    'Cpt commun (ext.)': f.compte_commun,
    'Location compteur': f.location_compteur,
    'Sur-conso':         f.sur_consommation_montant,
    'Total TTC':         f.total_ttc,
  }))

  const ws = utils.json_to_sheet(rows_xl)
  // Largeur colonnes
  ws['!cols'] = Object.keys(rows_xl[0]||{}).map(k => ({ wch: Math.max(k.length, 12) }))

  const wb = utils.book_new()
  utils.book_append_sheet(wb, ws, 'Récapitulatif')
  writeFile(wb, `recapitulatif_acogema_${qAnnee.value}${qMois.value ? '_M'+qMois.value : ''}.xlsx`)
}
</script>

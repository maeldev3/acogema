<template>
  <div>
    <div class="flex items-center gap-3 mb-8">
      <NuxtLink to="/factures" class="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg></NuxtLink>
      <div><h1 class="text-2xl font-bold text-slate-800">Générer une facture</h1><p class="text-slate-400 mt-0.5 text-sm">Calcul automatique selon le cahier des charges</p></div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Formulaire -->
      <div class="space-y-5">
        <!-- Sélection client/relevé -->
        <div class="card">
          <h3 class="font-semibold text-slate-800 mb-4">1. Sélection du client</h3>
          <div class="space-y-3">
            <div><label class="lbl">Client *</label>
              <select v-model="form.client_id" class="input-field" @change="onClientSelect">
                <option value="">— Sélectionner —</option>
                <option v-for="c in clientsList" :key="c.id" :value="c.id">{{ c.nom }} {{ c.prenom }} ({{ c.ref_client }}) — {{ c.categorie }}</option>
              </select>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div><label class="lbl">Mois *</label><select v-model.number="form.mois" class="input-field" @change="loadReleve"><option v-for="m in MOIS.slice(1).map((l,i)=>({v:i+1,l}))" :key="m.v" :value="m.v">{{ m.l }}</option></select></div>
              <div><label class="lbl">Année *</label><input v-model.number="form.annee" type="number" class="input-field" min="2020" @change="loadReleve" /></div>
            </div>
          </div>
        </div>

        <!-- Index -->
        <div class="card">
          <h3 class="font-semibold text-slate-800 mb-4">2. Index compteur</h3>
          <div class="grid grid-cols-3 gap-3">
            <div><label class="lbl">Ancien index</label><input v-model.number="form.ancien_index" type="number" step="0.001" class="input-field bg-slate-50 cursor-not-allowed" readonly /></div>
            <div><label class="lbl">Nouvel index *</label><input v-model.number="form.nouvel_index" type="number" step="0.001" class="input-field" required @input="recalc" /></div>
            <div class="bg-sky-50 rounded-xl p-3 flex flex-col items-center justify-center">
              <p class="text-[10px] text-sky-400 font-semibold uppercase mb-1">Conso.</p>
              <p class="text-lg font-bold text-water">{{ conso.toFixed(2) }}</p>
              <p class="text-[10px] text-sky-400">m³</p>
            </div>
          </div>
        </div>

        <!-- Paramètres -->
        <div class="card">
          <h3 class="font-semibold text-slate-800 mb-4">3. Paramètres</h3>
          <div class="space-y-3">
            <div class="grid grid-cols-2 gap-3">
              <div><label class="lbl">Catégorie</label><input :value="clientInfo?.categorie||'—'" class="input-field bg-slate-50" readonly /></div>
              <div><label class="lbl">Prix unitaire (Ar/m³)</label><input v-model.number="form.prix_unitaire" type="number" class="input-field" @input="recalc" /></div>
            </div>
            <div><label class="lbl">Location compteur (Ar)</label><input v-model.number="form.location_compteur" type="number" class="input-field" @input="recalc" /></div>
            <div><label class="lbl">Date limite de paiement</label><input v-model="form.date_limite_paiement" type="date" class="input-field" /></div>
            <div class="flex items-center gap-2 p-3 bg-amber-50 rounded-lg">
              <input type="checkbox" v-model="form.solvable" id="solvable" class="rounded" @change="recalc" />
              <label for="solvable" class="text-sm font-medium text-amber-800">Client solvable (taxes appliquées)</label>
            </div>
          </div>
        </div>
      </div>

      <!-- Aperçu calculs -->
      <div class="space-y-5">
        <div class="card">
          <h3 class="font-semibold text-slate-800 mb-4">Aperçu de la facture</h3>
          <div v-if="clientInfo" class="mb-4 p-3 bg-slate-50 rounded-lg text-xs space-y-1">
            <p><span class="text-slate-400">Client :</span> <strong>{{ clientInfo.nom }} {{ clientInfo.prenom }}</strong></p>
            <p><span class="text-slate-400">Adresse :</span> {{ clientInfo.adresse||'—' }}</p>
            <p><span class="text-slate-400">Fokontany :</span> {{ clientInfo.fokontany||'—' }}</p>
            <p><span class="text-slate-400">Réf. client :</span> <code>{{ clientInfo.ref_client }}</code></p>
            <p><span class="text-slate-400">Code client :</span> {{ clientInfo.code_client||'—' }}</p>
            <p><span class="text-slate-400">Réf. compteur :</span> {{ clientInfo.ref_compteur||'—' }}</p>
            <p><span class="text-slate-400">Lieu :</span> {{ clientInfo.lieux?.nom }}</p>
          </div>

          <table class="w-full text-xs mb-4">
            <thead><tr class="table-header"><th class="py-2 text-left px-2">Désignation</th><th class="py-2 text-left px-2">Taux</th><th class="py-2 text-right px-2">Montant (Ar)</th></tr></thead>
            <tbody class="divide-y divide-slate-100">
              <tr class="hover:bg-slate-50"><td class="py-2 px-2">Consommation HT ({{ conso.toFixed(3) }} m³ × {{ form.prix_unitaire }} Ar)</td><td></td><td class="py-2 px-2 text-right font-mono">{{ fmt(calc.consommation_ht) }}</td></tr>
              <tr class="hover:bg-slate-50"><td class="py-2 px-2 text-slate-500">Redevance renouvellement</td><td class="py-2 px-2 text-slate-400">2%</td><td class="py-2 px-2 text-right font-mono text-slate-600">{{ fmt(calc.redevance_renouvellement) }}</td></tr>
              <tr class="hover:bg-slate-50"><td class="py-2 px-2 text-slate-500">Redevance assainissement</td><td class="py-2 px-2 text-slate-400">2%</td><td class="py-2 px-2 text-right font-mono text-slate-600">{{ fmt(calc.redevance_assainissement) }}</td></tr>
              <tr class="hover:bg-slate-50"><td class="py-2 px-2 text-slate-500">Redevance branchement social</td><td class="py-2 px-2 text-slate-400">2%</td><td class="py-2 px-2 text-right font-mono text-slate-600">{{ fmt(calc.redevance_branchement_social) }}</td></tr>
              <tr class="hover:bg-slate-50"><td class="py-2 px-2 text-slate-500">Taxe communale</td><td class="py-2 px-2 text-slate-400">6%</td><td class="py-2 px-2 text-right font-mono text-slate-600">{{ fmt(calc.taxe_communale) }}</td></tr>
              <tr class="hover:bg-slate-50"><td class="py-2 px-2 text-slate-500">Compte commun (extension)</td><td class="py-2 px-2 text-slate-400">2%</td><td class="py-2 px-2 text-right font-mono text-slate-600">{{ fmt(calc.compte_commun) }}</td></tr>
              <tr class="hover:bg-slate-50"><td class="py-2 px-2 text-slate-500">Location compteur</td><td></td><td class="py-2 px-2 text-right font-mono text-slate-600">{{ fmt(calc.location_compteur) }}</td></tr>
              <tr class="hover:bg-slate-50"><td class="py-2 px-2 text-slate-500">Sur-consommation {{ clientInfo?.categorie==='BS' ? '(BS=0%)' : conso>10 ? `(${(conso-10).toFixed(2)} m³ surplus × 20%)` : '(≤10 m³)' }}</td><td class="py-2 px-2 text-slate-400">{{ clientInfo?.categorie==='BP'&&conso>10?'20%':'0%' }}</td><td class="py-2 px-2 text-right font-mono text-slate-600">{{ fmt(calc.sur_consommation_montant) }}</td></tr>
              <tr class="bg-sky-50 font-bold"><td class="py-3 px-2 text-slate-800">TOTAL TTC</td><td></td><td class="py-3 px-2 text-right text-water text-sm">{{ fmt(calc.total_ttc) }}</td></tr>
            </tbody>
          </table>

          <div v-if="!form.solvable" class="text-xs text-amber-600 bg-amber-50 p-2 rounded mb-3">⚠️ Client non solvable : taxes non appliquées</div>

          <div v-if="saveErr" class="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-3">{{ saveErr }}</div>
          <div v-if="saved" class="bg-green-50 text-green-700 text-sm p-3 rounded-lg mb-3">✅ Facture {{ savedNum }} enregistrée !</div>

          <button @click="saveFacture" :disabled="saving||!form.client_id||conso<=0" class="btn-primary w-full py-3">
            {{ saving ? 'Enregistrement...' : 'Générer et enregistrer la facture' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
definePageMeta({ middleware:'auth', layout:'default' })
const supabase = useSupabaseClient()
const route = useRoute()
const { MOIS, calcFacture, fmtAr } = await import('~/composables/useFacture')
const fmt = fmtAr

const now = new Date()
const form = reactive({ client_id:'', mois:now.getMonth()+1, annee:now.getFullYear(), ancien_index:0, nouvel_index:0, prix_unitaire:0, location_compteur:2500, date_limite_paiement:'', solvable:true })
const saving = ref(false); const saveErr = ref(''); const saved = ref(false); const savedNum = ref('')
const clientInfo = ref(null)

const conso = computed(() => Math.max(0, form.nouvel_index - form.ancien_index))
const calc = computed(() => calcFacture(conso.value, form.prix_unitaire, clientInfo.value?.categorie||'BP', form.location_compteur, form.solvable))

const { data: clientsList } = await useAsyncData('cl-gen', async()=>{ const{data}=await supabase.from('clients').select('id,nom,prenom,ref_client,code_client,categorie,adresse,fokontany,ref_compteur,lieu_id,solvable,lieux(nom,tarif_bp,tarif_bs,agence,email,telephone,siege)').eq('actif',true).order('nom'); return data||[] })

// Auto-charger depuis un relevé si ?releve=xxx
onMounted(async () => {
  if (route.query.releve) {
    const { data } = await supabase.from('releves').select('*, clients(*, lieux(*))').eq('id', route.query.releve).single()
    if (data) {
      form.client_id = data.client_id; form.mois = data.mois; form.annee = data.annee
      form.ancien_index = data.ancien_index; form.nouvel_index = data.nouvel_index
      clientInfo.value = data.clients
      const c = data.clients
      form.solvable = c.solvable ?? true
      form.prix_unitaire = c.categorie==='BP' ? (c.lieux?.tarif_bp||0) : (c.lieux?.tarif_bs||0)
    }
  }
})

const loadReleve = async () => {
  if (!form.client_id) return
  const { data } = await supabase.from('releves').select('ancien_index,nouvel_index').eq('client_id',form.client_id).eq('mois',form.mois).eq('annee',form.annee).maybeSingle()
  if (data) { form.ancien_index = data.ancien_index; form.nouvel_index = data.nouvel_index }
}

const onClientSelect = async () => {
  const c = clientsList.value?.find(x=>x.id===form.client_id)
  clientInfo.value = c||null
  if (c) {
    form.solvable = c.solvable ?? true
    form.prix_unitaire = c.categorie==='BP' ? (c.lieux?.tarif_bp||0) : (c.lieux?.tarif_bs||0)
    await loadReleve()
  }
}

const recalc = () => {} // calc is reactive, nothing needed

const saveFacture = async () => {
  saving.value = true; saveErr.value = ''; saved.value = false
  // Générer numéro facture côté client (fallback simple)
  const { data: numData } = await supabase.rpc('generer_numero_facture', { p_annee: form.annee })
  const numero = numData || `FAC-${form.annee}-${Date.now()}`
  const c = clientInfo.value
  const payload = {
    numero_facture: numero,
    client_id: form.client_id, lieu_id: c?.lieu_id,
    mois: form.mois, annee: form.annee,
    ancien_index: form.ancien_index, nouvel_index: form.nouvel_index, consommation: conso.value,
    categorie: c?.categorie||'BP', prix_unitaire: form.prix_unitaire,
    ...calc.value,
    date_emission: new Date().toISOString().split('T')[0],
    date_limite_paiement: form.date_limite_paiement||null,
    statut: 'émis'
  }
  const { error } = await supabase.from('factures').insert(payload)
  if (error) saveErr.value = error.message
  else { saved.value = true; savedNum.value = numero }
  saving.value = false
}
</script>
<style scoped>.lbl{@apply block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide}</style>

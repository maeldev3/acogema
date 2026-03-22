<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3 mb-8">
      <div><h1 class="text-2xl font-bold text-slate-800">Relevés de compteurs</h1><p class="text-slate-400 mt-1">Saisie des index — l'ancien index se reporte automatiquement</p></div>
      <div class="flex flex-wrap gap-2">
        <button v-if="selected.length" @click="delSelected" class="btn-danger text-sm flex items-center gap-2">Supprimer ({{ selected.length }})</button>
        <button @click="exportXlsx" class="btn-secondary text-sm flex items-center gap-2"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>Export Excel</button>
        <button @click="openModal()" class="btn-primary text-sm flex items-center gap-2"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>Nouveau relevé</button>
      </div>
    </div>

    <!-- Filtres -->
    <div class="card mb-5 p-4">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <input v-model="qSearch" type="text" placeholder="Nom ou réf. client..." class="input-field text-sm" />
        <select v-model="qLieu" class="input-field text-sm"><option value="">Tous les lieux</option><option v-for="l in lieux" :key="l.id" :value="l.id">{{ l.nom }}</option></select>
        <select v-model="qMois" class="input-field text-sm"><option value="">Tous les mois</option><option v-for="m in MOIS" :key="m.v" :value="m.v">{{ m.l }}</option></select>
        <input v-model.number="qAnnee" type="number" placeholder="Année" class="input-field text-sm" min="2020" />
      </div>
    </div>

    <div class="card p-0 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead><tr class="table-header border-b border-slate-200">
            <th class="px-4 py-3 w-10"><input type="checkbox" @change="e=>selected=e.target.checked?rows.map(r=>r.id):[]" :checked="rows.length&&selected.length===rows.length" class="rounded"/></th>
            <th class="px-4 py-3 text-left">Période</th>
            <th class="px-4 py-3 text-left">Client</th>
            <th class="px-4 py-3 text-left">Lieu</th>
            <th class="px-4 py-3 text-right">Ancien index</th>
            <th class="px-4 py-3 text-right">Nouvel index</th>
            <th class="px-4 py-3 text-right">Conso. (m³)</th>
            <th class="px-4 py-3 text-left">Actions</th>
          </tr></thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="!rows.length"><td colspan="8" class="text-center py-12 text-slate-400">Aucun relevé</td></tr>
            <tr v-for="r in rows" :key="r.id" class="hover:bg-slate-50">
              <td class="px-4 py-3"><input type="checkbox" :value="r.id" v-model="selected" class="rounded"/></td>
              <td class="px-4 py-3 font-semibold text-slate-700">{{ mnl(r.mois) }} {{ r.annee }}</td>
              <td class="px-4 py-3"><p class="font-medium">{{ r.clients?.nom }} {{ r.clients?.prenom }}</p><p class="text-xs text-slate-400 font-mono">{{ r.clients?.ref_client }}</p></td>
              <td class="px-4 py-3 text-xs text-slate-500">{{ r.lieux?.nom }}</td>
              <td class="px-4 py-3 text-right font-mono text-slate-600">{{ r.ancien_index }}</td>
              <td class="px-4 py-3 text-right font-mono text-slate-800 font-semibold">{{ r.nouvel_index }}</td>
              <td class="px-4 py-3 text-right font-bold text-water">{{ r.consommation }}</td>
              <td class="px-4 py-3">
                <div class="flex gap-1">
                  <button @click="openModal(r)" class="p-1.5 text-slate-400 hover:text-water hover:bg-sky-50 rounded-lg"><svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg></button>
                  <button @click="del(r.id)" class="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg"><svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>
                  <NuxtLink :to="`/factures/generer?releve=${r.id}`" class="p-1.5 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg" title="Générer facture"><svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg></NuxtLink>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>{{ (pg-1)*pp+1 }}–{{ Math.min(pg*pp,total) }} sur {{ total }}</span>
        <div class="flex gap-2"><button @click="pg--" :disabled="pg===1" class="btn-secondary text-xs py-1 px-3">←</button><button @click="pg++" :disabled="pg*pp>=total" class="btn-secondary text-xs py-1 px-3">→</button></div>
      </div>
    </div>

    <!-- Modal saisie relevé -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" @click.self="showModal=false">
        <div class="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
          <h2 class="text-lg font-bold text-slate-800 mb-5">{{ editing ? 'Modifier le relevé' : 'Saisir un relevé' }}</h2>
          <form @submit.prevent="save" class="space-y-4">
            <div>
              <label class="lbl">Client *</label>
              <select v-model="form.client_id" class="input-field" required @change="onClientChange">
                <option value="">— Sélectionner —</option>
                <option v-for="c in clientsList" :key="c.id" :value="c.id">{{ c.nom }} {{ c.prenom }} ({{ c.ref_client }})</option>
              </select>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div><label class="lbl">Mois *</label><select v-model.number="form.mois" class="input-field" required @change="onClientChange"><option v-for="m in MOIS" :key="m.v" :value="m.v">{{ m.l }}</option></select></div>
              <div><label class="lbl">Année *</label><input v-model.number="form.annee" type="number" class="input-field" required min="2020" @change="onClientChange" /></div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div><label class="lbl">Ancien index</label><input v-model.number="form.ancien_index" type="number" step="0.001" class="input-field bg-slate-50 text-slate-500 cursor-not-allowed" readonly /></div>
              <div><label class="lbl">Nouvel index *</label><input v-model.number="form.nouvel_index" type="number" step="0.001" class="input-field" required /></div>
            </div>
            <div class="bg-sky-50 border border-sky-200 rounded-xl p-4 flex items-center gap-4">
              <svg class="w-8 h-8 text-water flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"/></svg>
              <div>
                <p class="text-xs text-sky-500 font-semibold">Consommation calculée</p>
                <p class="text-2xl font-bold text-water">{{ Math.max(0, form.nouvel_index - form.ancien_index).toFixed(3) }} <span class="text-sm font-normal text-sky-400">m³</span></p>
              </div>
            </div>
            <div v-if="loadingIdx" class="text-xs text-slate-400 flex items-center gap-2"><svg class="w-3 h-3 animate-spin" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Chargement de l'ancien index…</div>
            <div v-if="err" class="bg-red-50 text-red-600 text-sm p-3 rounded-lg">{{ err }}</div>
            <div class="flex gap-3 justify-end">
              <button type="button" @click="showModal=false" class="btn-secondary">Annuler</button>
              <button type="submit" class="btn-primary" :disabled="saving">{{ saving?'Enregistrement...':'Enregistrer' }}</button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>
<script setup>
definePageMeta({ middleware:'auth', layout:'default' })
const supabase = useSupabaseClient()
const MOIS=[{v:1,l:'Janvier'},{v:2,l:'Février'},{v:3,l:'Mars'},{v:4,l:'Avril'},{v:5,l:'Mai'},{v:6,l:'Juin'},{v:7,l:'Juillet'},{v:8,l:'Août'},{v:9,l:'Septembre'},{v:10,l:'Octobre'},{v:11,l:'Novembre'},{v:12,l:'Décembre'}]
const mnl = (m) => MOIS.find(x=>x.v===m)?.l||m
const showModal=ref(false); const editing=ref(null); const saving=ref(false); const err=ref(''); const loadingIdx=ref(false)
const selected=ref([]); const qSearch=ref(''); const qLieu=ref(''); const qMois=ref(''); const qAnnee=ref(new Date().getFullYear())
const pg=ref(1); const pp=20; const total=ref(0)
const form=reactive({client_id:'',lieu_id:'',mois:new Date().getMonth()+1,annee:new Date().getFullYear(),ancien_index:0,nouvel_index:0})

const { data: lieux } = await useAsyncData('lieux-rel', async()=>{ const{data}=await supabase.from('lieux').select('id,nom').order('nom'); return data||[] })
const { data: clientsList } = await useAsyncData('cl-rel', async()=>{ const{data}=await supabase.from('clients').select('id,nom,prenom,ref_client,lieu_id').eq('actif',true).order('nom'); return data||[] })
const { data: rows, refresh } = await useAsyncData('releves', async()=>{
  let q=supabase.from('releves').select('*,clients(nom,prenom,ref_client),lieux(nom)',{count:'exact'})
  if(qSearch.value) q=q.ilike('clients.nom',`%${qSearch.value}%`)
  if(qLieu.value) q=q.eq('lieu_id',qLieu.value)
  if(qMois.value) q=q.eq('mois',qMois.value)
  if(qAnnee.value) q=q.eq('annee',qAnnee.value)
  q=q.order('annee',{ascending:false}).order('mois',{ascending:false}).range((pg.value-1)*pp,pg.value*pp-1)
  const{data,count}=await q; total.value=count||0; return data||[]
},{watch:[qSearch,qLieu,qMois,qAnnee,pg]})

const onClientChange = async () => {
  if (!form.client_id) return
  loadingIdx.value = true
  const c = clientsList.value?.find(x=>x.id===form.client_id)
  if (c) form.lieu_id = c.lieu_id
  const pm = form.mois===1 ? 12 : form.mois-1
  const pa = form.mois===1 ? form.annee-1 : form.annee
  const { data } = await supabase.from('releves').select('nouvel_index').eq('client_id',form.client_id).eq('mois',pm).eq('annee',pa).maybeSingle()
  form.ancien_index = data?.nouvel_index ?? 0
  loadingIdx.value = false
}

const openModal=async(r=null)=>{
  editing.value=r?.id||null; err.value=''
  if(r) { Object.assign(form,{client_id:r.client_id,lieu_id:r.lieu_id,mois:r.mois,annee:r.annee,ancien_index:r.ancien_index,nouvel_index:r.nouvel_index}) }
  else { Object.assign(form,{client_id:'',lieu_id:'',mois:new Date().getMonth()+1,annee:new Date().getFullYear(),ancien_index:0,nouvel_index:0}) }
  showModal.value=true
}
const save=async()=>{
  saving.value=true; err.value=''
  const p={client_id:form.client_id,lieu_id:form.lieu_id,mois:form.mois,annee:form.annee,ancien_index:form.ancien_index,nouvel_index:form.nouvel_index}
  const{error}=editing.value?await supabase.from('releves').update(p).eq('id',editing.value):await supabase.from('releves').insert(p)
  if(error) err.value=error.message; else{showModal.value=false;await refresh()}; saving.value=false
}
const del=async(id)=>{ if(!confirm('Supprimer ce relevé ?'))return; await supabase.from('releves').delete().eq('id',id); await refresh() }
const delSelected=async()=>{ if(!confirm(`Supprimer ${selected.value.length} relevés ?`))return; await supabase.from('releves').delete().in('id',selected.value); selected.value=[];await refresh() }
const exportXlsx=async()=>{
  const{utils,writeFile}=await import('xlsx')
  const{data}=await supabase.from('releves').select('mois,annee,ancien_index,nouvel_index,consommation,clients(nom,prenom,ref_client),lieux(nom)')
  const r=(data||[]).map(r=>({'Mois':r.mois,'Année':r.annee,'Client':`${r.clients?.nom} ${r.clients?.prenom}`,'Réf':r.clients?.ref_client,'Lieu':r.lieux?.nom,'Ancien index':r.ancien_index,'Nouvel index':r.nouvel_index,'Conso m³':r.consommation}))
  const ws=utils.json_to_sheet(r);const wb=utils.book_new();utils.book_append_sheet(wb,ws,'Relevés');writeFile(wb,'releves_acogema.xlsx')
}
</script>
<style scoped>.lbl{@apply block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide}</style>

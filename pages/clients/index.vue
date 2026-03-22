<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3 mb-8">
      <div><h1 class="text-2xl font-bold text-slate-800">Clients</h1><p class="text-slate-400 mt-1">{{ total }} clients enregistrés</p></div>
      <div class="flex flex-wrap gap-2">
        <button v-if="selected.length" @click="delSelected" class="btn-danger flex items-center gap-2 text-sm">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
          Supprimer ({{ selected.length }})
        </button>
        <button @click="exportXlsx" class="btn-secondary flex items-center gap-2 text-sm"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>Export Excel</button>
        <button @click="openModal()" class="btn-primary flex items-center gap-2 text-sm"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>Nouveau client</button>
      </div>
    </div>

    <!-- Filtres -->
    <div class="card mb-5 p-4">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <input v-model="qSearch" type="text" placeholder="Nom, réf..." class="input-field text-sm" />
        <select v-model="qLieu" class="input-field text-sm"><option value="">Tous les lieux</option><option v-for="l in lieux" :key="l.id" :value="l.id">{{ l.nom }}</option></select>
        <select v-model="qCat" class="input-field text-sm"><option value="">Toutes catégories</option><option value="BP">BP</option><option value="BS">BS</option></select>
        <select v-model="qActif" class="input-field text-sm"><option value="">Tous</option><option value="true">Actifs</option><option value="false">Inactifs</option></select>
      </div>
    </div>

    <!-- Table -->
    <div class="card p-0 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead><tr class="table-header border-b border-slate-200">
            <th class="px-4 py-3 w-10"><input type="checkbox" @change="e => selected = e.target.checked ? rows.map(c=>c.id) : []" :checked="rows.length&&selected.length===rows.length" class="rounded" /></th>
            <th class="px-4 py-3 text-left">Réf. Client</th>
            <th class="px-4 py-3 text-left">Nom & Prénom</th>
            <th class="px-4 py-3 text-left">Lieu</th>
            <th class="px-4 py-3 text-left">Fokontany</th>
            <th class="px-4 py-3 text-left">Cat.</th>
            <th class="px-4 py-3 text-left">Compteur</th>
            <th class="px-4 py-3 text-left">Solvable</th>
            <th class="px-4 py-3 text-left">Statut</th>
            <th class="px-4 py-3 text-left">Actions</th>
          </tr></thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="!rows.length"><td colspan="10" class="text-center py-12 text-slate-400">Aucun client trouvé</td></tr>
            <tr v-for="c in rows" :key="c.id" class="hover:bg-slate-50 transition-colors">
              <td class="px-4 py-3"><input type="checkbox" :value="c.id" v-model="selected" class="rounded" /></td>
              <td class="px-4 py-3 font-mono text-xs text-slate-600 font-semibold">{{ c.ref_client }}</td>
              <td class="px-4 py-3"><p class="font-medium text-slate-800">{{ c.nom }} {{ c.prenom }}</p><p class="text-xs text-slate-400">{{ c.code_client }}</p></td>
              <td class="px-4 py-3 text-slate-500 text-xs">{{ c.lieux?.nom }}</td>
              <td class="px-4 py-3 text-slate-500 text-xs">{{ c.fokontany }}</td>
              <td class="px-4 py-3"><span :class="c.categorie==='BP'?'badge-bp':'badge-bs'">{{ c.categorie }}</span></td>
              <td class="px-4 py-3 font-mono text-xs">{{ c.ref_compteur }}</td>
              <td class="px-4 py-3"><span class="text-xs px-2 py-0.5 rounded-full" :class="c.solvable?'bg-emerald-100 text-emerald-700':'bg-orange-100 text-orange-700'">{{ c.solvable?'Oui':'Non' }}</span></td>
              <td class="px-4 py-3"><span class="text-xs px-2 py-0.5 rounded-full" :class="c.actif?'bg-green-100 text-green-700':'bg-slate-100 text-slate-500'">{{ c.actif?'Actif':'Inactif' }}</span></td>
              <td class="px-4 py-3">
                <div class="flex gap-1">
                  <button @click="openModal(c)" class="p-1.5 text-slate-400 hover:text-water hover:bg-sky-50 rounded-lg"><svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg></button>
                  <button @click="del(c.id)" class="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg"><svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>{{ (pg-1)*pp+1 }}–{{ Math.min(pg*pp,total) }} sur {{ total }}</span>
        <div class="flex gap-2">
          <button @click="pg--" :disabled="pg===1" class="btn-secondary text-xs py-1 px-3">←</button>
          <button @click="pg++" :disabled="pg*pp>=total" class="btn-secondary text-xs py-1 px-3">→</button>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" @click.self="showModal=false">
        <div class="bg-white rounded-2xl p-6 w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
          <h2 class="text-lg font-bold text-slate-800 mb-5">{{ editing ? 'Modifier le client' : 'Nouveau client' }}</h2>
          <form @submit.prevent="save" class="space-y-4">
            <div class="grid grid-cols-2 gap-3">
              <div><label class="lbl">Nom *</label><input v-model="form.nom" class="input-field" required /></div>
              <div><label class="lbl">Prénom</label><input v-model="form.prenom" class="input-field" /></div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div><label class="lbl">Réf. Client *</label><input v-model="form.ref_client" class="input-field" required /></div>
              <div><label class="lbl">Code Client</label><input v-model="form.code_client" class="input-field" /></div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div><label class="lbl">Lieu *</label><select v-model="form.lieu_id" class="input-field" required><option value="">—</option><option v-for="l in lieux" :key="l.id" :value="l.id">{{ l.nom }}</option></select></div>
              <div><label class="lbl">Catégorie *</label><select v-model="form.categorie" class="input-field" required><option value="BP">BP — Branchement Particulier</option><option value="BS">BS — Branchement Social</option></select></div>
            </div>
            <div><label class="lbl">Adresse</label><input v-model="form.adresse" class="input-field" /></div>
            <div class="grid grid-cols-2 gap-3">
              <div><label class="lbl">Fokontany</label><input v-model="form.fokontany" class="input-field" /></div>
              <div><label class="lbl">Réf. Compteur</label><input v-model="form.ref_compteur" class="input-field" /></div>
            </div>
            <div class="flex gap-6">
              <label class="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" v-model="form.actif" class="rounded" /> Client actif</label>
              <label class="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" v-model="form.solvable" class="rounded" /> Solvable</label>
            </div>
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
const showModal=ref(false); const editing=ref(null); const saving=ref(false); const err=ref('')
const selected=ref([]); const qSearch=ref(''); const qLieu=ref(''); const qCat=ref(''); const qActif=ref('')
const pg=ref(1); const pp=20; const total=ref(0)
const form=reactive({nom:'',prenom:'',ref_client:'',code_client:'',lieu_id:'',categorie:'BP',adresse:'',fokontany:'',ref_compteur:'',actif:true,solvable:true})

const { data: lieux } = await useAsyncData('lieux-cl', async()=>{ const{data}=await supabase.from('lieux').select('id,nom').order('nom'); return data||[] })

const { data: rows, refresh } = await useAsyncData('clients', async()=>{
  let q=supabase.from('clients').select('*,lieux(nom)',{count:'exact'})
  if(qSearch.value) q=q.or(`nom.ilike.%${qSearch.value}%,prenom.ilike.%${qSearch.value}%,ref_client.ilike.%${qSearch.value}%`)
  if(qLieu.value) q=q.eq('lieu_id',qLieu.value)
  if(qCat.value) q=q.eq('categorie',qCat.value)
  if(qActif.value!=='') q=q.eq('actif',qActif.value==='true')
  q=q.order('nom').range((pg.value-1)*pp, pg.value*pp-1)
  const{data,count}=await q; total.value=count||0; return data||[]
},{watch:[qSearch,qLieu,qCat,qActif,pg]})

const openModal=(c=null)=>{ editing.value=c?.id||null; err.value=''; c?Object.assign(form,c):Object.assign(form,{nom:'',prenom:'',ref_client:'',code_client:'',lieu_id:'',categorie:'BP',adresse:'',fokontany:'',ref_compteur:'',actif:true,solvable:true}); showModal.value=true }
const save=async()=>{
  saving.value=true; err.value=''
  const p={nom:form.nom,prenom:form.prenom,ref_client:form.ref_client,code_client:form.code_client,lieu_id:form.lieu_id,categorie:form.categorie,adresse:form.adresse,fokontany:form.fokontany,ref_compteur:form.ref_compteur,actif:form.actif,solvable:form.solvable}
  const{error}=editing.value?await supabase.from('clients').update(p).eq('id',editing.value):await supabase.from('clients').insert(p)
  if(error) err.value=error.message; else{showModal.value=false;await refresh()}; saving.value=false
}
const del=async(id)=>{ if(!confirm('Supprimer ?'))return; await supabase.from('clients').delete().eq('id',id); await refresh() }
const delSelected=async()=>{ if(!confirm(`Supprimer ${selected.value.length} clients ?`))return; await supabase.from('clients').delete().in('id',selected.value); selected.value=[];await refresh() }
const exportXlsx=async()=>{
  const{utils,writeFile}=await import('xlsx')
  const{data}=await supabase.from('clients').select('ref_client,code_client,nom,prenom,adresse,fokontany,categorie,ref_compteur,solvable,actif,lieux(nom)')
  const rows=(data||[]).map(c=>({'Réf':c.ref_client,'Code':c.code_client,'Nom':c.nom,'Prénom':c.prenom,'Adresse':c.adresse,'Fokontany':c.fokontany,'Cat.':c.categorie,'Compteur':c.ref_compteur,'Lieu':c.lieux?.nom,'Solvable':c.solvable?'Oui':'Non','Actif':c.actif?'Oui':'Non'}))
  const ws=utils.json_to_sheet(rows);const wb=utils.book_new();utils.book_append_sheet(wb,ws,'Clients');writeFile(wb,'clients_acogema.xlsx')
}
</script>
<style scoped>.lbl{@apply block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide}</style>

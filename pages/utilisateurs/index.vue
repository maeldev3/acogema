<template>
  <div>
    <div class="flex items-center justify-between mb-8">
      <div><h1 class="text-2xl font-bold text-slate-800">Utilisateurs</h1><p class="text-slate-400 mt-1">Gestion des accès et rôles (isomatrix)</p></div>
    </div>

    <div class="card p-0 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead><tr class="table-header border-b border-slate-200">
            <th class="px-4 py-3 text-left">Utilisateur</th>
            <th class="px-4 py-3 text-left">Email</th>
            <th class="px-4 py-3 text-left">Agence (Lieu)</th>
            <th class="px-4 py-3 text-left">Rôle</th>
            <th class="px-4 py-3 text-left">Statut</th>
            <th class="px-4 py-3 text-left">Actions</th>
          </tr></thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="!users.length"><td colspan="6" class="text-center py-12 text-slate-400">Aucun utilisateur</td></tr>
            <tr v-for="u in users" :key="u.id" class="hover:bg-slate-50">
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center text-water font-bold text-sm flex-shrink-0">{{ (u.prenom||u.nom||'?').charAt(0).toUpperCase() }}</div>
                  <p class="font-medium">{{ u.prenom }} {{ u.nom }}</p>
                </div>
              </td>
              <td class="px-4 py-3 text-slate-500 text-xs">{{ u.email }}</td>
              <td class="px-4 py-3 text-xs">{{ u.lieux?.nom || '— Toutes agences' }}</td>
              <td class="px-4 py-3">
                <select v-model="u.role" @change="updateRole(u)" class="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white" :class="roleCls(u.role)">
                  <option value="admin">admin</option>
                  <option value="superviseur">superviseur</option>
                  <option value="agent">agent</option>
                </select>
              </td>
              <td class="px-4 py-3">
                <button @click="toggleActif(u)" class="text-xs px-2 py-1 rounded-full font-semibold" :class="u.actif?'bg-green-100 text-green-700':'bg-slate-100 text-slate-500'">{{ u.actif?'Actif':'Inactif' }}</button>
              </td>
              <td class="px-4 py-3">
                <div class="flex gap-2">
                  <button @click="openModal(u)" class="p-1.5 text-slate-400 hover:text-water hover:bg-sky-50 rounded-lg"><svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg></button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal modifier lieu/rôle -->
    <Teleport to="body">
      <div v-if="showModal && editUser" class="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" @click.self="showModal=false">
        <div class="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
          <h2 class="font-bold text-slate-800 mb-4">Modifier {{ editUser.prenom }} {{ editUser.nom }}</h2>
          <div class="space-y-3">
            <div><label class="lbl">Rôle</label>
              <select v-model="editUser.role" class="input-field">
                <option value="admin">Administrateur</option>
                <option value="superviseur">Superviseur</option>
                <option value="agent">Agent</option>
              </select>
            </div>
            <div><label class="lbl">Agence (filtre isomatrix)</label>
              <select v-model="editUser.lieu_id" class="input-field">
                <option value="">— Toutes les agences —</option>
                <option v-for="l in lieux" :key="l.id" :value="l.id">{{ l.nom }}</option>
              </select>
            </div>
            <div class="flex items-center gap-2"><input type="checkbox" v-model="editUser.actif" id="ua" class="rounded" /><label for="ua" class="text-sm">Compte actif</label></div>
          </div>
          <div class="flex gap-3 justify-end mt-4">
            <button @click="showModal=false" class="btn-secondary">Annuler</button>
            <button @click="saveUser" class="btn-primary">Enregistrer</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
<script setup>
definePageMeta({ middleware:'auth', layout:'default' })
const supabase = useSupabaseClient()
const showModal=ref(false); const editUser=ref(null)
const roleCls=(r)=>({'admin':'text-purple-700','superviseur':'text-blue-700','agent':'text-green-700'}[r]||'')

const { data: lieux } = await useAsyncData('lieux-usr', async()=>{ const{data}=await supabase.from('lieux').select('id,nom').order('nom'); return data||[] })
const { data: users, refresh } = await useAsyncData('users', async()=>{
  const{data}=await supabase.from('profils').select('*, lieux(nom)').order('created_at',{ascending:false})
  // Enrichir avec email depuis auth (si admin)
  return (data||[]).map(u=>({...u, email: u.email||'—'}))
})

const updateRole=async(u)=>{ await supabase.from('profils').update({role:u.role}).eq('id',u.id) }
const toggleActif=async(u)=>{ u.actif=!u.actif; await supabase.from('profils').update({actif:u.actif}).eq('id',u.id) }
const openModal=(u)=>{ editUser.value={...u}; showModal.value=true }
const saveUser=async()=>{
  await supabase.from('profils').update({role:editUser.value.role,lieu_id:editUser.value.lieu_id||null,actif:editUser.value.actif}).eq('id',editUser.value.id)
  showModal.value=false; await refresh()
}
</script>
<style scoped>.lbl{@apply block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide}</style>

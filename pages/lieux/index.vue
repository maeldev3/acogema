<template>
  <div>
    <div class="flex items-center justify-between mb-8">
      <div><h1 class="text-2xl font-bold text-slate-800">Lieux</h1><p class="text-slate-400 mt-1">Sites d'exploitation et tarifications</p></div>
      <button @click="openModal()" class="btn-primary flex items-center gap-2"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>Nouveau lieu</button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      <div v-for="l in lieux" :key="l.id" class="card hover:shadow-md transition-all">
        <div class="flex items-start justify-between mb-4">
          <div class="w-11 h-11 rounded-xl bg-sky-50 flex items-center justify-center">
            <svg class="w-6 h-6 text-water" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><circle cx="12" cy="11" r="3"/></svg>
          </div>
          <div class="flex gap-1.5">
            <button @click="openModal(l)" class="p-1.5 text-slate-400 hover:text-water hover:bg-sky-50 rounded-lg transition-colors"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg></button>
            <button @click="del(l.id)" class="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>
          </div>
        </div>
        <h3 class="font-bold text-slate-800 text-lg leading-tight">{{ l.nom }}</h3>
        <p class="text-xs text-slate-400 mb-4">{{ l.agence }}</p>
        <div class="grid grid-cols-2 gap-2 mb-3">
          <div class="bg-slate-50 rounded-lg p-3 text-center">
            <p class="text-[10px] text-slate-400 font-semibold uppercase mb-1">BP</p>
            <p class="text-sm font-bold text-slate-800">{{ l.tarif_bp?.toLocaleString() }} Ar</p>
            <p class="text-[10px] text-slate-400">/ m³</p>
          </div>
          <div class="bg-sky-50 rounded-lg p-3 text-center">
            <p class="text-[10px] text-sky-500 font-semibold uppercase mb-1">BS</p>
            <p class="text-sm font-bold text-water">{{ l.tarif_bs?.toLocaleString() }} Ar</p>
            <p class="text-[10px] text-sky-400">/ m³</p>
          </div>
        </div>
        <div class="text-xs text-slate-400 space-y-0.5 pt-2 border-t border-slate-100">
          <p>📞 {{ l.telephone || l.siege || '—' }}</p>
          <p>✉️ {{ l.email }}</p>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" @click.self="showModal=false">
        <div class="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
          <h2 class="text-lg font-bold text-slate-800 mb-5">{{ editing ? 'Modifier le lieu' : 'Nouveau lieu' }}</h2>
          <form @submit.prevent="save" class="space-y-4">
            <div class="grid grid-cols-2 gap-3">
              <div><label class="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide">Nom *</label><input v-model="form.nom" class="input-field" required /></div>
              <div><label class="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide">Agence</label><input v-model="form.agence" class="input-field" /></div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div><label class="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide">Tarif BP (Ar/m³) *</label><input v-model.number="form.tarif_bp" type="number" class="input-field" required /></div>
              <div><label class="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide">Tarif BS (Ar/m³) *</label><input v-model.number="form.tarif_bs" type="number" class="input-field" required /></div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div><label class="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide">Téléphone</label><input v-model="form.telephone" class="input-field" /></div>
              <div><label class="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide">Email</label><input v-model="form.email" type="email" class="input-field" /></div>
            </div>
            <div v-if="err" class="bg-red-50 text-red-600 text-sm p-3 rounded-lg">{{ err }}</div>
            <div class="flex gap-3 justify-end pt-1">
              <button type="button" @click="showModal=false" class="btn-secondary">Annuler</button>
              <button type="submit" class="btn-primary" :disabled="saving">{{ saving ? 'Enregistrement...' : 'Enregistrer' }}</button>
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
const showModal = ref(false); const editing = ref(null); const saving = ref(false); const err = ref('')
const form = reactive({ nom:'', agence:'', tarif_bp:0, tarif_bs:0, telephone:'', email:'rehasajp@yahoo.com' })
const { data: lieux, refresh } = await useAsyncData('lieux', async () => { const { data } = await supabase.from('lieux').select('*').order('nom'); return data||[] })
const openModal = (l=null) => { editing.value=l?.id||null; err.value=''; l ? Object.assign(form,l) : Object.assign(form,{nom:'',agence:'',tarif_bp:0,tarif_bs:0,telephone:'',email:'rehasajp@yahoo.com'}); showModal.value=true }
const save = async () => {
  saving.value=true; err.value=''
  const p = { nom:form.nom, agence:form.agence, tarif_bp:form.tarif_bp, tarif_bs:form.tarif_bs, telephone:form.telephone, email:form.email }
  const { error } = editing.value ? await supabase.from('lieux').update(p).eq('id',editing.value) : await supabase.from('lieux').insert(p)
  if (error) err.value=error.message; else { showModal.value=false; await refresh() }
  saving.value=false
}
const del = async (id) => { if (!confirm('Supprimer ce lieu ?')) return; await supabase.from('lieux').delete().eq('id',id); await refresh() }
</script>

<template>
  <div class="w-full max-w-lg relative z-10">
    <div class="bg-white rounded-2xl shadow-2xl p-8">
      <div class="text-center mb-6">
        <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 mx-auto flex items-center justify-center mb-3 shadow-lg shadow-sky-200">
          <svg class="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
          </svg>
        </div>
        <h2 class="text-xl font-bold text-slate-800">Créer un compte</h2>
        <p class="text-slate-400 text-sm mt-1">Rejoindre ACOGEMA</p>
      </div>

      <form @submit.prevent="handleRegister" class="space-y-4">
        <div class="grid grid-cols-2 gap-3">
          <div><label class="lbl">Prénom</label><input v-model="form.prenom" class="input-field" placeholder="Jean" required /></div>
          <div><label class="lbl">Nom *</label><input v-model="form.nom" class="input-field" placeholder="DUPONT" required /></div>
        </div>
        <div><label class="lbl">Email *</label><input v-model="form.email" type="email" class="input-field" placeholder="jean@acogema.mg" required /></div>
        <div>
          <label class="lbl">Mot de passe *</label>
          <div class="relative">
            <input v-model="form.password" :type="showPwd ? 'text' : 'password'" class="input-field pr-10" minlength="6" placeholder="Min. 6 caractères" required />
            <button type="button" @click="showPwd=!showPwd" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path v-if="!showPwd" stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                <path v-else stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59M21 21l-3.59-3.59"/>
              </svg>
            </button>
          </div>
        </div>
        <div>
          <label class="lbl">Agence (Lieu)</label>
          <select v-model="form.lieu_id" class="input-field">
            <option value="">— Toutes les agences —</option>
            <option v-for="l in lieux" :key="l.id" :value="l.id">{{ l.nom }}</option>
          </select>
          <p class="text-[10px] text-slate-400 mt-1">Ce choix détermine les données auxquelles vous aurez accès.</p>
        </div>

        <div v-if="error" class="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-xl">{{ error }}</div>
        <div v-if="success" class="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-xl">
          ✅ Compte créé ! Vérifiez votre email pour confirmer votre inscription.
        </div>

        <button type="submit" class="btn-primary w-full py-3 flex items-center justify-center gap-2" :disabled="loading">
          <svg v-if="loading" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
          {{ loading ? 'Inscription...' : "S'inscrire" }}
        </button>
        <div class="text-center">
          <NuxtLink to="/login" class="text-sm text-water hover:underline">Déjà un compte ? Se connecter</NuxtLink>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth' })
const supabase = useSupabaseClient()
const form = reactive({ prenom: '', nom: '', email: '', password: '', lieu_id: '' })
const loading = ref(false); const error = ref(''); const success = ref(false); const showPwd = ref(false)

const { data: lieux } = await useAsyncData('lieux-reg', async () => {
  const { data } = await supabase.from('lieux').select('id,nom').order('nom')
  return data || []
})

const handleRegister = async () => {
  loading.value = true; error.value = ''
  const { data, error: err } = await supabase.auth.signUp({
    email: form.email, password: form.password,
    options: { data: { prenom: form.prenom, nom: form.nom } }
  })
  if (err) { error.value = err.message; loading.value = false; return }
  if (data.user) {
    await supabase.from('profils').insert({
      id: data.user.id, nom: form.nom, prenom: form.prenom,
      lieu_id: form.lieu_id || null, role: 'agent'
    })
  }
  success.value = true; loading.value = false
}
</script>
<style scoped>.lbl { @apply block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wide; }</style>

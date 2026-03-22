<template>
  <div class="w-full max-w-lg relative z-10">
    <div class="bg-white rounded-2xl shadow-2xl p-8">
      <h2 class="text-2xl font-bold text-slate-800 mb-1">Créer un compte</h2>
      <p class="text-slate-400 text-sm mb-6">Rejoindre ACOGEMA</p>
      <form @submit.prevent="handleRegister" class="space-y-4">
        <div class="grid grid-cols-2 gap-3">
          <div><label class="block text-sm font-medium text-slate-700 mb-1">Prénom</label><input v-model="form.prenom" class="input-field" required /></div>
          <div><label class="block text-sm font-medium text-slate-700 mb-1">Nom *</label><input v-model="form.nom" class="input-field" required /></div>
        </div>
        <div><label class="block text-sm font-medium text-slate-700 mb-1">Email *</label><input v-model="form.email" type="email" class="input-field" required /></div>
        <div><label class="block text-sm font-medium text-slate-700 mb-1">Mot de passe *</label><input v-model="form.password" type="password" class="input-field" minlength="6" required /></div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Agence (Lieu)</label>
          <select v-model="form.lieu_id" class="input-field">
            <option value="">-- Sélectionner un lieu --</option>
            <option v-for="l in lieux" :key="l.id" :value="l.id">{{ l.nom }}</option>
          </select>
        </div>
        <div v-if="error" class="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-200">{{ error }}</div>
        <div v-if="success" class="bg-green-50 text-green-700 text-sm p-3 rounded-lg border border-green-200">✅ Compte créé ! Vérifiez votre email pour confirmer.</div>
        <button type="submit" class="btn-primary w-full py-3" :disabled="loading">{{ loading ? 'Inscription...' : "S'inscrire" }}</button>
        <div class="text-center"><NuxtLink to="/login" class="text-sm text-water hover:underline">Déjà un compte ? Se connecter</NuxtLink></div>
      </form>
    </div>
  </div>
</template>
<script setup>
definePageMeta({ layout: 'auth' })
const supabase = useSupabaseClient()
const form = reactive({ prenom:'', nom:'', email:'', password:'', lieu_id:'' })
const loading = ref(false); const error = ref(''); const success = ref(false)
const { data: lieux } = await useAsyncData('lieux-auth', async () => { const { data } = await supabase.from('lieux').select('id,nom').order('nom'); return data||[] })
const handleRegister = async () => {
  loading.value = true; error.value = ''
  const { data, error: err } = await supabase.auth.signUp({ email: form.email, password: form.password, options: { data: { prenom: form.prenom, nom: form.nom } } })
  if (err) { error.value = err.message; loading.value = false; return }
  if (data.user) await supabase.from('profils').insert({ id: data.user.id, nom: form.nom, prenom: form.prenom, lieu_id: form.lieu_id || null })
  success.value = true; loading.value = false
}
</script>

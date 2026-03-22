<template>
  <div class="w-full max-w-md relative z-10">
    <div class="bg-white rounded-2xl shadow-2xl p-8">
      <h2 class="text-2xl font-bold text-slate-800 mb-1">Mot de passe oublié</h2>
      <p class="text-slate-400 text-sm mb-6">Un lien de réinitialisation sera envoyé par email</p>
      <form @submit.prevent="handleReset" class="space-y-4">
        <div><label class="block text-sm font-medium text-slate-700 mb-1">Email</label><input v-model="email" type="email" class="input-field" required /></div>
        <div v-if="error" class="bg-red-50 text-red-600 text-sm p-3 rounded-lg">{{ error }}</div>
        <div v-if="success" class="bg-green-50 text-green-700 text-sm p-3 rounded-lg">✅ Email envoyé ! Vérifiez votre boîte.</div>
        <button type="submit" class="btn-primary w-full py-3" :disabled="loading">{{ loading ? 'Envoi...' : 'Envoyer le lien' }}</button>
        <div class="text-center"><NuxtLink to="/login" class="text-sm text-water hover:underline">← Retour à la connexion</NuxtLink></div>
      </form>
    </div>
  </div>
</template>
<script setup>
definePageMeta({ layout: 'auth' })
const supabase = useSupabaseClient()
const email = ref(''); const loading = ref(false); const error = ref(''); const success = ref(false)
const handleReset = async () => {
  loading.value = true; error.value = ''
  const { error: err } = await supabase.auth.resetPasswordForEmail(email.value, { redirectTo: `${window.location.origin}/reset-password` })
  if (err) error.value = err.message; else success.value = true
  loading.value = false
}
</script>

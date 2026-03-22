<template>
  <div class="w-full max-w-md relative z-10">
    <div class="bg-white rounded-2xl shadow-2xl p-8">
      <div class="text-center mb-6">
        <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 mx-auto flex items-center justify-center mb-4 shadow-lg">
          <svg class="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/>
          </svg>
        </div>
        <h2 class="text-xl font-bold text-slate-800">Nouveau mot de passe</h2>
        <p class="text-slate-400 text-sm mt-1">Choisissez un nouveau mot de passe sécurisé</p>
      </div>

      <form @submit.prevent="handleReset" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Nouveau mot de passe</label>
          <input v-model="password" type="password" class="input-field" placeholder="••••••••" minlength="6" required />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Confirmer le mot de passe</label>
          <input v-model="confirm" type="password" class="input-field" placeholder="••••••••" required />
        </div>
        <div v-if="error" class="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-200">{{ error }}</div>
        <div v-if="success" class="bg-green-50 text-green-700 text-sm p-3 rounded-lg border border-green-200">
          ✅ Mot de passe mis à jour ! Redirection…
        </div>
        <button type="submit" class="btn-primary w-full py-3" :disabled="loading">
          {{ loading ? 'Mise à jour...' : 'Enregistrer le mot de passe' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth' })
const supabase = useSupabaseClient()
const router = useRouter()

const password = ref('')
const confirm  = ref('')
const loading  = ref(false)
const error    = ref('')
const success  = ref(false)

const handleReset = async () => {
  error.value = ''
  if (password.value !== confirm.value) { error.value = 'Les mots de passe ne correspondent pas.'; return }
  loading.value = true
  const { error: err } = await supabase.auth.updateUser({ password: password.value })
  if (err) { error.value = err.message; loading.value = false; return }
  success.value = true
  setTimeout(() => router.push('/dashboard'), 2000)
  loading.value = false
}
</script>

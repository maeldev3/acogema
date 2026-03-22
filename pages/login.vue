<template>
  <div class="w-full max-w-md relative z-10">
    <div class="bg-white rounded-2xl shadow-2xl p-8">
      <div class="text-center mb-8">
        <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 mx-auto flex items-center justify-center mb-4 shadow-lg">
          <svg class="w-9 h-9 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"/>
          </svg>
        </div>
        <h2 class="text-2xl font-bold text-slate-800">ACOGEMA</h2>
        <p class="text-slate-400 text-sm mt-1">Gestion de l'eau — Connexion</p>
      </div>
      <form @submit.prevent="handleLogin" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Email</label>
          <input v-model="form.email" type="email" class="input-field" placeholder="votre@email.com" required />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Mot de passe</label>
          <input v-model="form.password" type="password" class="input-field" placeholder="••••••••" required />
        </div>
        <div v-if="error" class="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg">{{ error }}</div>
        <button type="submit" class="btn-primary w-full py-3 text-base" :disabled="loading">
          <span v-if="loading" class="flex items-center justify-center gap-2">
            <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> Connexion...
          </span>
          <span v-else>Se connecter</span>
        </button>
        <div class="flex items-center justify-between text-sm pt-1">
          <NuxtLink to="/mot-de-passe-oublie" class="text-water hover:underline">Mot de passe oublié ?</NuxtLink>
          <NuxtLink to="/inscription" class="text-slate-500 hover:text-slate-700">S'inscrire</NuxtLink>
        </div>
      </form>
    </div>
  </div>
</template>
<script setup>
definePageMeta({ layout: 'auth' })
const supabase = useSupabaseClient(); const router = useRouter()
const form = reactive({ email:'', password:'' }); const loading = ref(false); const error = ref('')
const handleLogin = async () => {
  loading.value = true; error.value = ''
  const { error: err } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password })
  if (err) { error.value = err.message; loading.value = false; return }
  router.push('/dashboard')
}
</script>

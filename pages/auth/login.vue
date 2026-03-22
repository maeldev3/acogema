<template>
  <div class="w-full max-w-md relative z-10">
    <div class="bg-white rounded-2xl shadow-2xl p-8">
      <div class="text-center mb-8">
        <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 mx-auto flex items-center justify-center mb-4 shadow-lg shadow-sky-200">
          <svg class="w-9 h-9 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"/>
          </svg>
        </div>
        <h2 class="text-2xl font-bold text-slate-800">ACOGEMA</h2>
        <p class="text-slate-400 text-sm mt-1">Gestion de l'Eau — Connexion</p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-4">
        <div>
          <label class="lbl">Adresse email</label>
          <input v-model="form.email" type="email" class="input-field" placeholder="agent@acogema.mg" required />
        </div>
        <div>
          <label class="lbl">Mot de passe</label>
          <div class="relative">
            <input v-model="form.password" :type="showPwd ? 'text' : 'password'" class="input-field pr-10" placeholder="••••••••" required />
            <button type="button" @click="showPwd = !showPwd"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path v-if="!showPwd" stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                <path v-else stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
              </svg>
            </button>
          </div>
        </div>

        <div v-if="error" class="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-xl">{{ error }}</div>

        <button type="submit" class="btn-primary w-full py-3 text-base flex items-center justify-center gap-2" :disabled="loading">
          <svg v-if="loading" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
          {{ loading ? 'Connexion...' : 'Se connecter' }}
        </button>

        <div class="flex items-center justify-between text-sm pt-1">
          <NuxtLink to="/mot-de-passe-oublie" class="text-water hover:underline">Mot de passe oublié ?</NuxtLink>
          <NuxtLink to="/inscription" class="text-slate-500 hover:text-slate-700">S'inscrire</NuxtLink>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth' })
const supabase = useSupabaseClient()
const router = useRouter()
const form = reactive({ email: '', password: '' })
const loading = ref(false)
const error = ref('')
const showPwd = ref(false)
const { success: toastSuccess } = useToast()

const handleLogin = async () => {
  loading.value = true; error.value = ''
  const { error: err } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password })
  if (err) { error.value = err.message; loading.value = false; return }
  toastSuccess('Connexion réussie !')
  router.push('/dashboard')
}
</script>
<style scoped>.lbl { @apply block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wide; }</style>

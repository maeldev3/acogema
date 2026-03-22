<template>
  <div class="max-w-2xl">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-slate-800">Mon profil</h1>
      <p class="text-slate-400 mt-1">Gérer vos informations personnelles</p>
    </div>

    <div class="space-y-5">
      <!-- Infos personnelles -->
      <div class="card">
        <h3 class="font-semibold text-slate-800 mb-5 flex items-center gap-2">
          <svg class="w-5 h-5 text-water" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
          </svg>
          Informations personnelles
        </h3>

        <div class="flex items-center gap-4 mb-6 p-4 bg-slate-50 rounded-xl">
          <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white text-2xl font-bold shadow-sm">
            {{ initials }}
          </div>
          <div>
            <p class="font-bold text-slate-800 text-lg">{{ formInfo.prenom }} {{ formInfo.nom }}</p>
            <p class="text-sm text-slate-500">{{ user?.email }}</p>
            <span class="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold" :class="roleCls">{{ roleLabel }}</span>
          </div>
        </div>

        <form @submit.prevent="saveInfo" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div><label class="lbl">Prénom</label><input v-model="formInfo.prenom" class="input-field" /></div>
            <div><label class="lbl">Nom</label><input v-model="formInfo.nom" class="input-field" /></div>
          </div>
          <div>
            <label class="lbl">Agence</label>
            <input :value="profil?.lieux?.nom || '— Toutes agences —'" class="input-field bg-slate-50 cursor-not-allowed" readonly />
            <p class="text-[10px] text-slate-400 mt-1">L'agence est attribuée par un administrateur.</p>
          </div>

          <div v-if="infoMsg" class="text-sm p-3 rounded-xl" :class="infoMsg.type === 'ok' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-600 border border-red-200'">
            {{ infoMsg.text }}
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn-primary flex items-center gap-2" :disabled="savingInfo">
              <svg v-if="savingInfo" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
              {{ savingInfo ? 'Enregistrement...' : 'Enregistrer' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Changer mot de passe -->
      <div class="card">
        <h3 class="font-semibold text-slate-800 mb-5 flex items-center gap-2">
          <svg class="w-5 h-5 text-water" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/>
          </svg>
          Changer le mot de passe
        </h3>

        <form @submit.prevent="savePwd" class="space-y-4">
          <div>
            <label class="lbl">Nouveau mot de passe</label>
            <div class="relative">
              <input v-model="formPwd.password" :type="showPwd ? 'text' : 'password'" class="input-field pr-10" minlength="6" placeholder="Min. 6 caractères" />
              <button type="button" @click="showPwd=!showPwd" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                </svg>
              </button>
            </div>
          </div>
          <div>
            <label class="lbl">Confirmer</label>
            <input v-model="formPwd.confirm" :type="showPwd ? 'text' : 'password'" class="input-field" placeholder="Répéter le mot de passe" />
          </div>

          <div v-if="pwdMsg" class="text-sm p-3 rounded-xl" :class="pwdMsg.type === 'ok' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-600 border border-red-200'">
            {{ pwdMsg.text }}
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn-primary" :disabled="savingPwd">
              {{ savingPwd ? 'Mise à jour...' : 'Changer le mot de passe' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Infos session -->
      <div class="card bg-slate-50 border-slate-200">
        <h3 class="font-semibold text-slate-700 mb-3 text-sm">Informations de session</h3>
        <div class="space-y-1 text-xs text-slate-500">
          <p><span class="font-semibold text-slate-600">Email :</span> {{ user?.email }}</p>
          <p><span class="font-semibold text-slate-600">Rôle :</span> {{ roleLabel }}</p>
          <p><span class="font-semibold text-slate-600">Agence :</span> {{ profil?.lieux?.nom || '— Toutes agences —' }}</p>
          <p><span class="font-semibold text-slate-600">Compte créé le :</span> {{ fmtDate(profil?.created_at) }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth', layout: 'default' })
const supabase = useSupabaseClient()
const user = useSupabaseUser()
const { success: toastOk, error: toastErr } = useToast()

const { data: profil, refresh } = await useAsyncData('profil-page', async () => {
  if (!user.value) return null
  const { data } = await supabase.from('profils').select('*, lieux(nom)').eq('id', user.value.id).single()
  return data
})

const formInfo = reactive({ prenom: profil.value?.prenom || '', nom: profil.value?.nom || '' })
const formPwd  = reactive({ password: '', confirm: '' })
const savingInfo = ref(false); const infoMsg = ref<{type:string;text:string}|null>(null)
const savingPwd  = ref(false); const pwdMsg  = ref<{type:string;text:string}|null>(null)
const showPwd = ref(false)

const initials  = computed(() => `${formInfo.prenom?.charAt(0)||''}${formInfo.nom?.charAt(0)||''}`.toUpperCase() || 'U')
const roleLabel = computed(() => ({ admin:'Administrateur', superviseur:'Superviseur', agent:'Agent' }[profil.value?.role] || 'Agent'))
const roleCls   = computed(() => ({ admin:'bg-purple-100 text-purple-700', superviseur:'bg-blue-100 text-blue-700', agent:'bg-green-100 text-green-700' }[profil.value?.role] || 'bg-slate-100 text-slate-600'))
const fmtDate   = (d?: string) => d ? new Date(d).toLocaleDateString('fr-FR') : '—'

const saveInfo = async () => {
  savingInfo.value = true; infoMsg.value = null
  const { error } = await supabase.from('profils').update({ nom: formInfo.nom, prenom: formInfo.prenom }).eq('id', user.value!.id)
  if (error) { infoMsg.value = { type: 'err', text: error.message }; toastErr(error.message) }
  else { infoMsg.value = { type: 'ok', text: '✅ Informations mises à jour.' }; toastOk('Profil mis à jour !'); await refresh() }
  savingInfo.value = false
}

const savePwd = async () => {
  pwdMsg.value = null
  if (formPwd.password !== formPwd.confirm) { pwdMsg.value = { type: 'err', text: 'Les mots de passe ne correspondent pas.' }; return }
  if (formPwd.password.length < 6) { pwdMsg.value = { type: 'err', text: 'Minimum 6 caractères.' }; return }
  savingPwd.value = true
  const { error } = await supabase.auth.updateUser({ password: formPwd.password })
  if (error) { pwdMsg.value = { type: 'err', text: error.message }; toastErr(error.message) }
  else { pwdMsg.value = { type: 'ok', text: '✅ Mot de passe mis à jour.' }; toastOk('Mot de passe changé !'); formPwd.password = ''; formPwd.confirm = '' }
  savingPwd.value = false
}
</script>
<style scoped>.lbl { @apply block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wide; }</style>

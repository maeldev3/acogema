<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="modelValue" class="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4" @click.self="cancel">
        <div class="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
          <div class="flex items-start gap-4 mb-4">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" :class="typeColors.bg">
              <svg class="w-5 h-5" :class="typeColors.icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path v-if="type==='danger'" stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                <path v-else stroke-linecap="round" stroke-linejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <div class="flex-1">
              <h3 class="font-bold text-slate-800">{{ title }}</h3>
              <p class="text-sm text-slate-500 mt-1">{{ message }}</p>
            </div>
          </div>
          <div class="flex gap-3 justify-end">
            <button @click="cancel" class="btn-secondary text-sm">{{ cancelLabel || 'Annuler' }}</button>
            <button @click="confirm" class="text-sm px-4 py-2 rounded-xl font-semibold transition-colors" :class="typeColors.btn">
              {{ confirmLabel || 'Confirmer' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: boolean
  title: string
  message: string
  type?: 'danger' | 'info'
  confirmLabel?: string
  cancelLabel?: string
}>()
const emit = defineEmits(['update:modelValue', 'confirm', 'cancel'])

const typeColors = computed(() => props.type === 'danger'
  ? { bg: 'bg-red-100', icon: 'text-red-600', btn: 'bg-red-500 text-white hover:bg-red-600' }
  : { bg: 'bg-blue-100', icon: 'text-blue-600', btn: 'bg-water text-white hover:bg-water-dark' }
)
const confirm = () => { emit('confirm'); emit('update:modelValue', false) }
const cancel  = () => { emit('cancel');  emit('update:modelValue', false) }
</script>
<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>

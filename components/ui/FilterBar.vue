<template>
  <div class="card p-4 mb-5">
    <div class="grid gap-3" :class="`grid-cols-${Math.min(slots, 4)} md:grid-cols-${slots}`">
      <slot />
    </div>
    <div v-if="hasActiveFilters" class="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
      <span class="text-xs text-slate-400">Filtres actifs :</span>
      <button @click="$emit('reset')" class="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
        <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
        </svg>
        Réinitialiser
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ slots?: number; hasActiveFilters?: boolean }>()
defineEmits(['reset'])
</script>

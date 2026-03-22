<template>
  <div class="flex flex-wrap items-start justify-between gap-4 mb-8">
    <div>
      <div v-if="back" class="flex items-center gap-2 mb-2">
        <NuxtLink :to="back" class="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
          </svg>
        </NuxtLink>
        <span class="text-xs text-slate-400">{{ backLabel }}</span>
      </div>
      <h1 class="text-2xl font-bold text-slate-800">{{ title }}</h1>
      <p v-if="subtitle" class="text-slate-400 mt-1 text-sm">{{ subtitle }}</p>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
  back?: string
  backLabel?: string
}>()
</script>

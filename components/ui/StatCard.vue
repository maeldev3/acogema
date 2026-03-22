<template>
  <div class="card flex items-center gap-4 hover:shadow-md transition-shadow">
    <div class="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" :class="bgClass">
      <span v-html="icon" class="w-6 h-6" :class="iconClass"></span>
    </div>
    <div class="min-w-0">
      <p class="text-2xl font-bold text-slate-800 leading-tight truncate">{{ value }}</p>
      <p class="text-xs text-slate-400 mt-0.5 truncate">{{ label }}</p>
    </div>
    <div v-if="trend !== undefined" class="ml-auto text-xs font-semibold" :class="trend >= 0 ? 'text-green-600' : 'text-red-500'">
      {{ trend >= 0 ? '↑' : '↓' }} {{ Math.abs(trend) }}%
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  icon: string
  bgClass?: string
  iconClass?: string
  trend?: number
}>()
</script>

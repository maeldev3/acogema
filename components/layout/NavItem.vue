<template>
  <NuxtLink
    :to="to"
    class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150"
    :class="isActive
      ? 'bg-water text-white font-medium'
      : 'text-slate-400 hover:text-white hover:bg-slate-800'"
  >
    <IconBase :name="icon" class="w-4 h-4 shrink-0" />
    <span>{{ label }}</span>
  </NuxtLink>
</template>

<script setup lang="ts">
const props = defineProps<{ to: string; icon: string; label: string }>()
const route = useRoute()
const isActive = computed(() => route.path === props.to)
</script>

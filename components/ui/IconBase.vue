<template>
  <svg v-html="iconPath" :class="$attrs.class" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" />
</template>

<script setup lang="ts">
const props = defineProps<{ name: string }>()

const icons: Record<string, string> = {
  home: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>',
  'map-pin': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>',
  users: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>',
  activity: '<polyline stroke-linecap="round" stroke-linejoin="round" stroke-width="2" points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  'file-text': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline stroke-linecap="round" stroke-linejoin="round" stroke-width="2" points="14 2 14 8 20 8"/><line stroke-linecap="round" stroke-linejoin="round" stroke-width="2" x1="16" y1="13" x2="8" y2="13"/><line stroke-linecap="round" stroke-linejoin="round" stroke-width="2" x1="16" y1="17" x2="8" y2="17"/><polyline stroke-linecap="round" stroke-linejoin="round" stroke-width="2" points="10 9 9 9 8 9"/>',
  'bar-chart-2': '<line stroke-linecap="round" stroke-linejoin="round" stroke-width="2" x1="18" y1="20" x2="18" y2="10"/><line stroke-linecap="round" stroke-linejoin="round" stroke-width="2" x1="12" y1="20" x2="12" y2="4"/><line stroke-linecap="round" stroke-linejoin="round" stroke-width="2" x1="6" y1="20" x2="6" y2="14"/>',
  shield: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>',
  plus: '<line stroke-linecap="round" stroke-linejoin="round" stroke-width="2" x1="12" y1="5" x2="12" y2="19"/><line stroke-linecap="round" stroke-linejoin="round" stroke-width="2" x1="5" y1="12" x2="19" y2="12"/>',
  edit: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>',
  trash: '<polyline stroke-linecap="round" stroke-linejoin="round" stroke-width="2" points="3 6 5 6 21 6"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/>',
  download: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline stroke-linecap="round" stroke-linejoin="round" stroke-width="2" points="7 10 12 15 17 10"/><line stroke-linecap="round" stroke-linejoin="round" stroke-width="2" x1="12" y1="15" x2="12" y2="3"/>',
  search: '<circle stroke-linecap="round" stroke-linejoin="round" stroke-width="2" cx="11" cy="11" r="8"/><line stroke-linecap="round" stroke-linejoin="round" stroke-width="2" x1="21" y1="21" x2="16.65" y2="16.65"/>',
  'x': '<line stroke-linecap="round" stroke-linejoin="round" stroke-width="2" x1="18" y1="6" x2="6" y2="18"/><line stroke-linecap="round" stroke-linejoin="round" stroke-width="2" x1="6" y1="6" x2="18" y2="18"/>',
  eye: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle stroke-linecap="round" stroke-linejoin="round" stroke-width="2" cx="12" cy="12" r="3"/>',
  check: '<polyline stroke-linecap="round" stroke-linejoin="round" stroke-width="2" points="20 6 9 17 4 12"/>',
  'chevron-left': '<polyline stroke-linecap="round" stroke-linejoin="round" stroke-width="2" points="15 18 9 12 15 6"/>',
  'chevron-right': '<polyline stroke-linecap="round" stroke-linejoin="round" stroke-width="2" points="9 18 15 12 9 6"/>',
  'printer': '<polyline stroke-linecap="round" stroke-linejoin="round" stroke-width="2" points="6 9 6 2 18 2 18 9"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect stroke-linecap="round" stroke-linejoin="round" stroke-width="2" x="6" y="14" width="12" height="8"/>',
  'refresh-cw': '<polyline stroke-linecap="round" stroke-linejoin="round" stroke-width="2" points="23 4 23 10 17 10"/><polyline stroke-linecap="round" stroke-linejoin="round" stroke-width="2" points="1 20 1 14 7 14"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>',
}

const iconPath = computed(() => icons[props.name] || '')
</script>

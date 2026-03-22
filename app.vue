<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <!-- Toasts globaux -->
  <AppToast />
</template>

<script setup lang="ts">
import AppToast from '~/components/ui/AppToast.vue'
</script>

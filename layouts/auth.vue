<template>
  <div class="min-h-screen bg-gradient-to-br from-sky-900 via-blue-800 to-sky-700 flex items-center justify-center p-4 relative overflow-hidden">
    <div class="absolute top-0 left-0 w-full h-full pointer-events-none">
      <div class="absolute top-20 left-10 w-72 h-72 rounded-full bg-white/5 blur-3xl"></div>
      <div class="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-sky-400/10 blur-3xl"></div>
    </div>
    <slot />
  </div>
</template>

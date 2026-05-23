<script setup lang="ts">
import { RouterView } from 'vue-router';
import Sidebar from '@/components/Sidebar.vue';
</script>

<template>
  <div class="flex h-screen bg-[#F8FAFC] text-slate-800 font-sans selection:bg-indigo-100">
    <Sidebar />
    <main class="flex-1 overflow-y-auto px-4 sm:px-8 pt-16 lg:pt-0 lg:px-0">
      <RouterView v-slot="{ Component }">
        <transition
          enter-active-class="transition duration-300 ease-out"
          enter-from-class="opacity-0 translate-y-4"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition duration-200 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-4"
          mode="out-in"
        >
          <component :is="Component" />
        </transition>
      </RouterView>
    </main>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&display=swap');

:root {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", monospace;
  --bg-app: #F8FAFC;
  --sidebar-bg: #0F172A;
  --primary: #2563EB;
}

body {
  font-family: var(--font-sans);
  background-color: var(--bg-app);
  color: #1E293B;
}

.font-mono {
  font-family: var(--font-mono);
}

/* Scrollbar styling */
::-webkit-scrollbar {
  width: 8px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: #E2E8F0;
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: #CBD5E1;
}
</style>

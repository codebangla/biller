<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X
} from 'lucide-vue-next';

const route = useRoute();
const isCollapsed = ref(false);
const isMobileOpen = ref(false);

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { name: 'Invoices', icon: FileText, path: '/invoices' },
  { name: 'New', icon: PlusCircle, path: '/invoices/new' },
];

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};

const toggleMobile = () => {
  isMobileOpen.value = !isMobileOpen.value;
};

defineExpose({ toggleMobile });
</script>

<template>
  <!-- Mobile Toggle Button (Floating) -->
  <button @click="toggleMobile"
    class="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white border border-slate-200 rounded-lg shadow-sm text-slate-600 hover:text-indigo-600 transition-colors">
    <Menu v-if="!isMobileOpen" :size="20" />
    <X v-else :size="20" />
  </button>

  <!-- Mobile Overlay -->
  <div v-if="isMobileOpen" @click="isMobileOpen = false"
    class="lg:hidden fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 transition-opacity"></div>

  <!-- Sidebar Container -->
  <aside
    class="fixed lg:static inset-y-0 left-0 z-40 border-r border-slate-200 flex flex-col h-full bg-white text-slate-800 transition-all duration-300 ease-in-out shrink-0"
    :class="[
      isCollapsed ? 'w-20' : 'w-64',
      isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
    ]">
    <!-- Header -->
    <div class="p-6 flex items-center justify-between overflow-hidden h-20 shrink-0">
      <div class="flex items-center gap-3 transition-all duration-300" :class="isCollapsed ? 'ml-0.5' : ''">
        <div
          class="w-8 h-8 bg-indigo-600 text-white flex items-center justify-center rounded font-black text-xs shrink-0">
          BL</div>
        <span v-if="!isCollapsed" class="tracking-tight text-slate-900 font-bold whitespace-nowrap">Biller Pro</span>
      </div>
      <button @click="toggleCollapse"
        class="hidden lg:flex p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-900 transition-colors">
        <ChevronLeft v-if="!isCollapsed" :size="18" />
        <ChevronRight v-else :size="18" />
      </button>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
      <RouterLink v-for="item in menuItems" :key="item.path" :to="item.path" @click="isMobileOpen = false"
        class="flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium group relative"
        :class="route.path === item.path ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'">
        <component :is="item.icon" :size="20" class="shrink-0" />
        <span v-if="!isCollapsed" class="whitespace-nowrap transition-opacity duration-300">{{ item.name }}</span>

        <!-- Tooltip for collapsed state -->
        <div v-if="isCollapsed"
          class="absolute left-full ml-4 px-2 py-1 bg-slate-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap uppercase tracking-widest font-bold">
          {{ item.name }}
        </div>
      </RouterLink>
    </nav>

    <!-- Footer -->
    <div class="p-4 border-t border-slate-100 space-y-1">
      <button
        class="flex items-center gap-3 w-full px-3.5 py-2.5 text-slate-500 hover:text-slate-900 transition-colors text-sm rounded-lg font-medium group relative">
        <Settings :size="20" class="shrink-0" />
        <span v-if="!isCollapsed" class="whitespace-nowrap">Settings</span>
        <div v-if="isCollapsed"
          class="absolute left-full ml-4 px-2 py-1 bg-slate-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap uppercase tracking-widest font-bold z-50">
          Settings</div>
      </button>
      <button
        class="flex items-center gap-3 w-full px-3.5 py-2.5 text-slate-500 hover:text-red-600 transition-colors text-sm rounded-lg font-medium group relative">
        <LogOut :size="20" class="shrink-0" />
        <span v-if="!isCollapsed" class="whitespace-nowrap">Sign Out</span>
        <div v-if="isCollapsed"
          class="absolute left-full ml-4 px-2 py-1 bg-slate-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap uppercase tracking-widest font-bold z-50">
          Sign Out</div>
      </button>
    </div>
  </aside>
</template>

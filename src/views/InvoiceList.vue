<script setup lang="ts">
import { useInvoices } from '@/composables/useInvoices';
import { Search, Plus, Filter, MoreVertical, ExternalLink, ChevronLeft, ChevronRight, Loader2 } from 'lucide-vue-next';

const {
  invoices,
  page,
  totalPages,
  totalItems,
  searchQuery,
  statusFilter,
  nextPage,
  prevPage,
  loading,
} = useInvoices();

const getStatusClass = (status: string) => {
  switch (status) {
    case 'Paid': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    case 'Sent': return 'bg-blue-50 text-blue-700 border-blue-100';
    case 'Overdue': return 'bg-rose-50 text-rose-700 border-rose-100';
    default: return 'bg-slate-50 text-slate-600 border-slate-100';
  }
};

const calculateTotal = (invoice: any) => {
  return invoice.items.reduce((sum: number, item: any) => sum + (item.quantity * item.rate), 0);
};

const calculatePaid = (invoice: any) => {
  return invoice.payments.reduce((sum: number, p: any) => sum + p.amount, 0);
};

const calculateBalance = (invoice: any) => {
  return calculateTotal(invoice) - calculatePaid(invoice);
};
</script>

<template>
  <div class="p-8 max-w-7xl mx-auto">
    <div class="flex items-center justify-between mb-8">
      <div>
        <h2 class="text-2xl font-bold tracking-tight text-slate-900 leading-tight">Financial Records</h2>
        <p class="text-slate-500 text-sm">Enterprise invoice auditing and lifecycle tracking.</p>
      </div>
      <RouterLink to="/invoices/new"
        class="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-all text-sm shadow-sm">
        <Plus :size="18" />
        <span>New</span>
      </RouterLink>
    </div>

    <!-- Filter/Search -->
    <div class="flex flex-col md:flex-row gap-3 mb-6">
      <div class="relative flex-1">
        <Search class="absolute left-3 top-3 text-slate-400" :size="18" />
        <input v-model="searchQuery" type="text" placeholder="Filter by recipient or reference code..."
          class="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors text-sm shadow-sm" />
      </div>
      <div class="flex gap-2">
        <select v-model="statusFilter"
          class="px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-none focus:border-indigo-500 transition-colors text-sm shadow-sm min-w-[140px]">
          <option value="">All Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Sent">Sent</option>
          <option value="Overdue">Overdue</option>
          <option value="Draft">Draft</option>
        </select>
        <button
          class="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-700 font-medium hover:bg-slate-50 transition-colors text-sm shadow-sm">
          <Filter :size="18" />
          <span class="hidden sm:inline">Advanced</span>
        </button>
      </div>
    </div>

    <div class="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden relative">
      <!-- Loading Overlay -->
      <div v-if="loading" class="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex items-center justify-center">
        <Loader2 class="animate-spin text-indigo-600" :size="32" />
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse min-w-[800px] lg:min-w-0">
          <thead>
            <tr
              class="bg-slate-50/80 text-[10px] uppercase tracking-widest text-slate-500 border-b border-slate-200/60">
              <th class="px-6 py-4 font-bold">Entity / Recipient</th>
              <th class="px-6 py-4 font-bold">Document ID</th>
              <th class="px-6 py-4 font-bold">Emission Date</th>
              <th class="px-6 py-4 font-bold">Status</th>
              <th class="px-6 py-4 font-bold text-right text-slate-900">Gross</th>
              <th class="px-6 py-4 font-bold text-right text-indigo-600">Balance</th>
              <th class="px-6 py-4 font-bold text-center">Ops</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="invoice in invoices" :key="invoice.id" class="hover:bg-slate-50/50 transition-colors">
              <td class="px-6 py-4">
                <div class="flex flex-col">
                  <span class="font-bold text-slate-800 text-sm">{{ invoice.clientName }}</span>
                  <span class="text-[10px] text-slate-400 font-mono tracking-tighter">{{ invoice.clientEmail }}</span>
                </div>
              </td>
              <td class="px-6 py-4">
                <span class="font-mono text-[10px] text-slate-500">{{ invoice.invoiceNumber }}</span>
              </td>
              <td class="px-6 py-4 text-xs text-slate-500">
                {{ new Date(invoice.date).toLocaleDateString('en-DE', {
                  month: 'short', day: '2-digit', year: 'numeric'
                }) }}
              </td>
              <td class="px-6 py-4">
                <span
                  :class="['px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest border shrink-0 inline-block text-center min-w-[75px]', getStatusClass(invoice.status)]">
                  {{ invoice.status }}
                </span>
              </td>
              <td class="px-6 py-4 text-right font-bold text-slate-900 text-sm font-mono tracking-tighter">
                ${{ calculateTotal(invoice).toLocaleString() }}
              </td>
              <td class="px-6 py-4 text-right font-bold text-indigo-600 text-sm font-mono tracking-tighter">
                ${{ calculateBalance(invoice).toLocaleString() }}
              </td>
              <td class="px-6 py-4">
                <div class="flex items-center justify-center gap-1">
                  <RouterLink :to="`/invoices/edit/${invoice.id}`"
                    class="p-1.5 hover:bg-slate-100 rounded transition-colors text-slate-400 hover:text-slate-900">
                    <ExternalLink :size="16" />
                  </RouterLink>
                  <button class="p-1.5 hover:bg-slate-100 rounded transition-colors text-slate-400">
                    <MoreVertical :size="16" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="invoices.length === 0" class="py-24 text-center">
        <div class="bg-slate-50 p-4 rounded-full w-fit mx-auto mb-4">
          <Search class="text-slate-200" :size="32" />
        </div>
        <p class="text-slate-400 text-sm font-medium">No matching records found.</p>
        <p class="text-slate-300 text-xs mt-1">Try adjusting your search parameters.</p>
      </div>

      <!-- Pagination Footer -->
      <div class="p-4 bg-slate-50/50 border-t border-slate-200 flex items-center justify-between">
        <p class="text-xs text-slate-500 italic">
          Showing <span class="font-bold text-slate-700">{{ invoices.length }}</span> of <span
            class="font-bold text-slate-700">{{ totalItems }}</span> entries
        </p>
        <div class="flex items-center gap-2">
          <span class="text-xs text-slate-400 px-2 uppercase font-bold tracking-widest">Page {{ page }} of {{ totalPages
            || 1 }}</span>
          <div class="flex gap-1">
            <button @click="prevPage" :disabled="page === 1"
              class="p-2 border border-slate-200 rounded bg-white hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
              <ChevronLeft :size="16" />
            </button>
            <button @click="nextPage" :disabled="page >= totalPages"
              class="p-2 border border-slate-200 rounded bg-white hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
              <ChevronRight :size="16" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

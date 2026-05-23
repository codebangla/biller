<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useInvoiceStore } from '@/stores/invoiceStore';
import { TrendingUp, Clock, CheckCircle, AlertCircle, ArrowUpRight } from 'lucide-vue-next';

const store = useInvoiceStore();

onMounted(() => {
  store.fetchInvoices({ limit: 8 });
  store.fetchStats();
});

const stats = computed(() => [
  { name: 'Accounts Paid', value: `$${store.totalPaid.toLocaleString()}`, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { name: 'Receivable', value: `$${store.totalReceivable.toLocaleString()}`, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
  { name: 'Invoices Paid', value: store.stats.paidCount, icon: CheckCircle, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { name: 'Maturity Threshold', value: store.stats.overdueCount, icon: AlertCircle, color: 'text-rose-600', bg: 'bg-rose-50' },
]);

const recentInvoices = computed(() => store.invoices);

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
</script>

<template>
  <div class="p-8 max-w-7xl mx-auto">
    <header class="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
      <div>
        <h2 class="text-2xl font-bold tracking-tight text-slate-900 leading-tight">Operational Dashboard</h2>
        <p class="text-slate-500 text-sm">Real-time fiscal monitoring and performance audit.</p>
      </div>
      <div class="text-left sm:text-right w-full sm:w-auto border-t sm:border-t-0 border-slate-100 pt-4 sm:pt-0">
        <p class="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Platform State</p>
        <div class="flex items-center gap-1.5 justify-end">
          <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span class="text-xs font-bold text-slate-700 font-mono">NODE ACTIVE</span>
        </div>
      </div>
    </header>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div v-for="stat in stats" :key="stat.name" class="p-6 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-indigo-200 transition-colors cursor-default group">
        <div class="flex items-center justify-between mb-4">
          <div :class="[stat.bg, stat.color, 'p-2.5 rounded-lg transition-transform group-hover:scale-110']">
            <component :is="stat.icon" :size="20" />
          </div>
          <ArrowUpRight :size="16" class="text-slate-300 group-hover:text-indigo-600 transition-colors" />
        </div>
        <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{{ stat.name }}</p>
        <p class="text-2xl font-bold tracking-tight text-slate-900 font-mono">{{ stat.value }}</p>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Recent Activity -->
      <div class="lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col overflow-hidden">
        <div class="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <h3 class="font-bold text-slate-800 text-sm uppercase tracking-wider">Transaction Ledger</h3>
          <RouterLink to="/invoices" class="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 uppercase tracking-widest bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm transition-all hover:shadow-md">Audit All</RouterLink>
        </div>
        
        <div class="overflow-x-auto flex-1">
          <table class="w-full text-left">
            <thead>
              <tr class="text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-50">
                <th class="px-6 py-4 font-bold">Counterparty</th>
                <th class="px-6 py-4 font-bold">Reference</th>
                <th class="px-6 py-4 font-bold">Lifecycle State</th>
                <th class="px-6 py-4 font-bold text-right">Net Value</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr v-for="invoice in recentInvoices" :key="invoice.id" class="hover:bg-slate-50/50 transition-colors group">
                <td class="px-6 py-4">
                  <div class="flex flex-col">
                    <span class="font-bold text-slate-700 text-sm group-hover:text-indigo-600 transition-colors">{{ invoice.clientName }}</span>
                    <span class="text-[10px] text-slate-400 font-mono italic">{{ invoice.clientEmail }}</span>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span class="font-mono text-[10px] text-slate-500 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded">{{ invoice.invoiceNumber }}</span>
                </td>
                <td class="px-6 py-4 text-center">
                  <span :class="['px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest border block w-20 mx-auto', getStatusClass(invoice.status)]">
                    {{ invoice.status }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right font-bold text-slate-900 text-sm font-mono tracking-tighter">
                  ${{ calculateTotal(invoice).toLocaleString() }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Growth Chart -->
      <div class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-8">
          <h3 class="font-bold text-slate-800 text-sm uppercase tracking-wider">Revenue Index</h3>
          <div class="flex gap-1">
            <div class="w-1.5 h-1.5 rounded-full bg-indigo-600"></div>
            <div class="w-1.5 h-1.5 rounded-full bg-indigo-200"></div>
          </div>
        </div>
        
        <div class="space-y-6">
          <div class="flex items-end gap-2 h-40">
            <div 
              v-for="(val, i) in [45, 65, 55, 85, 70, 95, 80]" 
              :key="i"
              class="flex-1 bg-slate-100 rounded-t-lg transition-all duration-500 ease-in-out hover:bg-indigo-600 relative group cursor-pointer"
              :style="{ height: val + '%' }"
            >
              <div class="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity font-mono pointer-events-none">
                {{ val }}%
              </div>
            </div>
          </div>
          <div class="flex justify-between text-[9px] text-slate-400 font-mono uppercase tracking-tighter">
            <span>M1</span>
            <span>M2</span>
            <span>M3</span>
            <span>M4</span>
            <span>M5</span>
            <span>M6</span>
            <span>M7</span>
          </div>
        </div>

        <div class="mt-8 pt-8 border-t border-slate-100 space-y-5">
          <div class="flex justify-between items-center bg-indigo-50/30 p-3 rounded-lg border border-indigo-100/50">
            <div>
              <span class="text-[9px] font-bold text-indigo-400 uppercase tracking-[0.2em] block mb-1">Q4 Forecast</span>
              <span class="text-lg font-bold text-indigo-700 tracking-tighter font-mono">$1.82M</span>
            </div>
            <TrendingUp class="text-indigo-300" :size="24" />
          </div>
          
          <div class="space-y-2">
            <div class="flex justify-between text-[10px] font-bold text-slate-700 uppercase tracking-widest">
              <span>Annual Target</span>
              <span>82%</span>
            </div>
            <div class="w-full bg-slate-100 h-2 rounded-full overflow-hidden p-[1px] border border-slate-200 shadow-inner">
              <div class="bg-gradient-to-r from-indigo-500 to-indigo-700 h-full w-[82%] rounded-full shadow-sm"></div>
            </div>
          </div>
          
          <p class="text-[10px] text-slate-400 italic text-center">Data reconciled with decentralized ledger at 23:59 UTC</p>
        </div>
      </div>
    </div>
  </div>
</template>

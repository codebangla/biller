<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useInvoiceStore, type Invoice, type InvoiceItem, type PaymentRecord } from '@/stores/invoiceStore';
import { parseInvoicePrompt } from '@/services/geminiService';
import { AI_PROMPT_EXAMPLES } from '@/constants/templates';
import { Sparkles, Plus, Trash2, Save, Printer, History, CreditCard } from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();
const store = useInvoiceStore();

const isEditing = computed(() => !!route.params.id);
const promptInput = ref('');
const isParsing = ref(false);

const invoice = ref<Invoice>({
  id: Math.random().toString(36).substr(2, 9),
  invoiceNumber: `INV-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
  clientName: '',
  clientEmail: '',
  clientAddress: '',
  date: new Date().toISOString().split('T')[0],
  dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  status: 'Draft',
  items: [
    { id: Math.random().toString(36).substr(2, 9), description: '', quantity: 1, rate: 0 }
  ],
  payments: [],
  notes: '',
});

onMounted(async () => {
  if (isEditing.value) {
    const existing = await store.fetchInvoiceById(route.params.id as string);
    if (existing) {
      invoice.value = JSON.parse(JSON.stringify(existing));
    }
  }
});

const handleAiFill = async () => {
  if (!promptInput.value) return;
  isParsing.value = true;
  try {
    const result = await parseInvoicePrompt(promptInput.value);
    invoice.value.clientName = result.clientName || invoice.value.clientName;
    invoice.value.clientEmail = result.clientEmail || invoice.value.clientEmail;
    invoice.value.clientAddress = result.clientAddress || invoice.value.clientAddress;
    invoice.value.notes = result.notes || invoice.value.notes;

    if (result.items && result.items.length > 0) {
      invoice.value.items = result.items.map((item: any) => ({
        id: Math.random().toString(36).substr(2, 9),
        ...item
      }));
    }

    promptInput.value = '';
  } catch (error) {
    console.error('AI Parsing failed:', error);
    alert('AI was unable to parse the prompt. Please try again with more details.');
  } finally {
    isParsing.value = false;
  }
};

const addItem = () => {
  invoice.value.items.push({
    id: Math.random().toString(36).substr(2, 9),
    description: '',
    quantity: 1,
    rate: 0
  });
};

const removeItem = (id: string) => {
  invoice.value.items = invoice.value.items.filter(item => item.id !== id);
};

const subtotal = computed(() => {
  return invoice.value.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
});

const totalPaid = computed(() => {
  return invoice.value.payments.reduce((sum, p) => sum + p.amount, 0);
});

const balanceDue = computed(() => {
  return subtotal.value - totalPaid.value;
});

const saveInvoice = async () => {
  if (balanceDue.value <= 0 && subtotal.value > 0) {
    invoice.value.status = 'Paid';
  }

  const saved = await store.saveInvoice(invoice.value);
  if (!saved) {
    alert('Unable to save invoice right now. Please try again.');
    return;
  }

  router.push('/invoices');
};

const addPayment = () => {
  const amount = parseFloat(prompt('Enter payment amount:', balanceDue.value.toString()) || '0');
  if (amount <= 0) return;

  invoice.value.payments.push({
    id: Math.random().toString(36).substr(2, 9),
    date: new Date().toISOString().split('T')[0],
    amount: amount,
    method: 'Credit Card'
  });
};
</script>

<template>
  <div class="p-8 max-w-5xl mx-auto">
    <div class="flex items-center justify-between mb-8">
      <div>
        <RouterLink to="/invoices" class="text-xs font-bold text-slate-400 hover:text-slate-900 mb-2 inline-block">←
          RETURN TO INVENTORY</RouterLink>
        <h2 class="text-2xl font-bold tracking-tight text-slate-900">{{ isEditing ? 'Modification' : 'Registration' }} :
          {{ invoice.invoiceNumber }}</h2>
      </div>
      <div class="flex gap-2">
        <button @click="saveInvoice"
          class="flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-colors text-sm shadow-sm">
          <Save :size="16" />
          <span>Save</span>
        </button>
        <RouterLink v-if="isEditing" :to="`/invoices/print/${invoice.id}`"
          class="flex items-center gap-2 px-5 py-2 bg-white border border-slate-200 text-slate-700 rounded font-bold hover:bg-slate-50 transition-colors text-sm">
          <Printer :size="16" />
          <span>Print Manifest</span>
        </RouterLink>
      </div>
    </div>

    <!-- AI PROMPT PANEL - Enterprise Light -->
    <div class="bg-indigo-50/50 p-6 rounded-xl mb-8 shadow-sm border border-indigo-100">
      <div class="flex items-center gap-2 mb-3">
        <Sparkles class="text-indigo-600" :size="16" />
        <h3 class="text-indigo-900 font-bold text-xs uppercase tracking-widest">AI Extraction Engine</h3>
      </div>
      <div class="flex gap-4 mb-4">
        <textarea v-model="promptInput" rows="4"
          :placeholder="`PASTE REQUISITION OR EMAIL CONTENT...\nExample:\n${AI_PROMPT_EXAMPLES.OSCORP}`"
          class="flex-1 bg-white border border-indigo-200 rounded-lg px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors resize-none font-mono text-xs shadow-inner"></textarea>
        <div class="flex flex-col gap-2">
          <button @click="handleAiFill" :disabled="isParsing || !promptInput"
            class="px-6 py-4 bg-indigo-600 text-white font-bold rounded-lg text-xs hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 uppercase tracking-wider h-1/2 min-w-[140px] shadow-sm">
            <span v-if="isParsing" class="animate-spin text-[10px]">●</span>
            <span>{{ isParsing ? 'Processing' : 'Execute' }}</span>
          </button>
          <button @click="promptInput = AI_PROMPT_EXAMPLES.WAYNE"
            class="px-6 py-4 bg-white text-indigo-600 font-bold rounded-lg text-xs hover:bg-indigo-50 transition-all flex items-center justify-center gap-2 uppercase tracking-wider h-1/2 border border-indigo-200 shadow-sm">
            Load Template
          </button>
        </div>
      </div>

    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div class="md:col-span-2 space-y-8">
        <!-- CLIENT & DETAILS -->
        <section class="bg-white border border-slate-200 rounded p-6 shadow-sm">
          <h3
            class="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-400 mb-6 border-b border-slate-50 pb-2">
            Stakeholder Information</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div class="space-y-1">
              <label class="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Legal Entity Name</label>
              <input v-model="invoice.clientName" type="text"
                class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded text-sm focus:outline-none focus:border-blue-500" />
            </div>
            <div class="space-y-1">
              <label class="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Communication Email</label>
              <input v-model="invoice.clientEmail" type="email"
                class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded text-sm focus:outline-none focus:border-blue-500" />
            </div>
          </div>
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Registered Address</label>
            <textarea v-model="invoice.clientAddress" rows="2"
              class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded text-sm focus:outline-none focus:border-blue-500"></textarea>
          </div>
        </section>

        <!-- LINE ITEMS -->
        <section class="bg-white border border-slate-200 rounded p-6 shadow-sm">
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-400">Statement of Work</h3>
            <button @click="addItem"
              class="text-indigo-600 font-bold text-[10px] uppercase tracking-widest flex items-center gap-1 hover:underline">
              <Plus :size="12" /> Append Entry
            </button>
          </div>

          <div class="space-y-3">
            <div v-for="(item, idx) in invoice.items" :key="item.id" class="flex gap-3 items-start group">
              <div class="flex-1">
                <input v-model="item.description" type="text" placeholder="Service/Product Description"
                  class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded text-sm focus:outline-none focus:border-blue-500" />
              </div>
              <div class="w-20">
                <input v-model.number="item.quantity" type="number" step="0.1"
                  class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded text-sm text-center font-mono focus:outline-none" />
              </div>
              <div class="w-28 relative">
                <span class="absolute left-2.5 top-2.5 text-slate-400 text-[10px]">$</span>
                <input v-model.number="item.rate" type="number"
                  class="w-full pl-6 pr-3 py-2 bg-slate-50 border border-slate-200 rounded text-sm font-mono focus:outline-none" />
              </div>
              <div class="w-28 py-2.5 text-right font-bold text-sm text-slate-900 border-b border-transparent">
                ${{ (item.quantity * item.rate).toLocaleString() }}
              </div>
              <button @click="removeItem(item.id)"
                class="opacity-0 group-hover:opacity-100 p-2 text-slate-300 hover:text-red-600 transition-all">
                <Trash2 :size="14" />
              </button>
            </div>
          </div>
        </section>

        <!-- PAYMENT HISTORY -->
        <section v-if="isEditing" class="bg-white border border-slate-200 rounded p-6 shadow-sm">
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-400 flex items-center gap-2">
              <History :size="14" />
              Ledger Reconciliation
            </h3>
            <button @click="addPayment"
              class="text-green-600 font-bold text-[10px] uppercase tracking-widest flex items-center gap-1 hover:underline">
              <CreditCard :size="12" /> Register Creditation
            </button>
          </div>

          <div v-if="invoice.payments.length === 0"
            class="py-12 text-center border-2 border-dashed border-slate-50 rounded text-slate-400 text-[10px] uppercase tracking-widest">
            Nullified payment history.
          </div>
          <div v-else class="space-y-2">
            <div v-for="payment in invoice.payments" :key="payment.id"
              class="flex items-center justify-between p-3 bg-slate-50/50 rounded border border-slate-100 italic">
              <div class="flex gap-3 items-center">
                <div
                  class="w-8 h-8 bg-white border border-slate-200 text-slate-600 rounded-full flex items-center justify-center font-bold text-[9px] uppercase">
                  {{ payment.method.charAt(0) }}
                </div>
                <div>
                  <p class="font-bold text-xs text-slate-700">{{ payment.method }}</p>
                  <p class="text-[9px] text-slate-400 font-mono">{{ payment.date }}</p>
                </div>
              </div>
              <p class="font-bold text-green-600 text-sm tracking-tighter cursor-default">+ ${{
                payment.amount.toLocaleString() }}</p>
            </div>
          </div>
        </section>
      </div>

      <!-- SIDEBAR SUMMARY -->
      <div class="space-y-6">
        <div class="bg-slate-50 border border-slate-200 rounded p-6 shadow-sm sticky top-8">
          <h3 class="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-400 mb-6">Calculated Outlook</h3>

          <div class="space-y-3 mb-6">
            <div class="flex justify-between items-center text-xs">
              <span class="text-slate-500 uppercase tracking-widest font-semibold">Sub-Total</span>
              <span class="font-mono font-bold">${{ subtotal.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between items-center text-xs">
              <span class="text-slate-500 uppercase tracking-widest font-semibold">Tax Liability (0%)</span>
              <span class="font-mono font-bold">$0.00</span>
            </div>
            <div class="pt-4 border-t border-slate-200 flex justify-between items-center">
              <span class="text-xs font-bold uppercase tracking-widest text-slate-900">Gross Amount</span>
              <span class="text-xl font-bold font-mono tracking-tighter text-slate-900">${{ subtotal.toLocaleString()
                }}</span>
            </div>
            <div class="flex justify-between items-center text-indigo-600 text-[10px]">
              <span class="font-bold uppercase tracking-widest">Aggregate Paid</span>
              <span class="font-bold font-mono">- ${{ totalPaid.toLocaleString() }}</span>
            </div>
          </div>

          <div class="p-4 bg-white border border-slate-200 rounded mb-6 text-center">
            <p class="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">Total Outstanding</p>
            <p class="text-2xl font-bold font-mono tracking-tighter text-indigo-600">${{ balanceDue.toLocaleString() }}
            </p>
          </div>

          <div class="space-y-4">
            <div class="space-y-1">
              <label class="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Emission Date</label>
              <input v-model="invoice.date" type="date"
                class="w-full px-3 py-2 bg-white border border-slate-200 rounded text-xs font-mono" />
            </div>
            <div class="space-y-1">
              <label class="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Maturity Date</label>
              <input v-model="invoice.dueDate" type="date"
                class="w-full px-3 py-2 bg-white border border-slate-200 rounded text-xs font-mono" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

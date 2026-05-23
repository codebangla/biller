<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useInvoiceStore } from '@/stores/invoiceStore';
import { Download, Printer, ArrowLeft } from 'lucide-vue-next';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const route = useRoute();
const store = useInvoiceStore();
const invoice = ref<any>(null);

onMounted(async () => {
  const existing = await store.fetchInvoiceById(route.params.id as string);
  if (existing) {
    invoice.value = existing;
  }
});

const subtotal = computed(() => {
  return invoice.value?.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0) || 0;
});

const totalPaid = computed(() => {
  return invoice.value?.payments.reduce((sum, p) => sum + p.amount, 0) || 0;
});

const balanceDue = computed(() => {
  return subtotal.value - totalPaid.value;
});

const isExporting = ref(false);

const downloadPdf = async () => {
  const element = document.getElementById('invoice-to-print');
  if (!element) {
    console.error('Invoice element not found');
    return;
  }

  isExporting.value = true;

  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      onclone: (clonedDoc) => {
        const clonedElement = clonedDoc.getElementById('invoice-to-print');
        if (clonedElement) {
          clonedElement.style.boxShadow = 'none';
          clonedElement.style.border = 'none';
        }
      }
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.98);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'in',
      format: 'letter'
    });

    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${invoice.value?.invoiceNumber || 'invoice'}.pdf`);
  } catch (error) {
    console.error('PDF Export failed:', error);
    alert('Failed to generate PDF. Please try the Print button instead.');
  } finally {
    isExporting.value = false;
  }
};

const print = () => {
  window.print();
};
</script>

<template>
  <div class="min-h-screen bg-slate-100 p-8 flex flex-col items-center print:bg-white print:p-0">
    <!-- TOOLBAR -->
    <div
      class="max-w-[800px] w-full flex justify-between items-center mb-8 bg-white p-4 rounded border border-slate-200 shadow-sm print:hidden">
      <RouterLink :to="`/invoices/edit/${route.params.id}`"
        class="flex items-center gap-2 px-4 py-2 text-slate-500 hover:text-slate-900 font-bold transition-colors text-sm">
        <ArrowLeft :size="16" /> Back to Editor
      </RouterLink>
      <div class="flex gap-2">
        <button @click="print"
          class="flex items-center gap-2 px-4 py-2 bg-slate-50 text-slate-700 rounded font-bold border border-slate-200 hover:bg-slate-100 transition-colors text-sm">
          <Printer :size="16" /> Print
        </button>
        <button @click="downloadPdf" :disabled="isExporting"
          class="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded font-bold hover:bg-slate-800 transition-all text-sm shadow-sm disabled:opacity-50 disabled:cursor-not-allowed min-w-[140px] justify-center">
          <template v-if="isExporting">
            <span class="animate-spin text-[10px]">●</span>
            <span>Processing...</span>
          </template>
          <template v-else>
            <Download :size="16" />
            <span>Export PDF</span>
          </template>
        </button>
      </div>
    </div>

    <!-- INVOICE SHEET -->
    <div id="invoice-to-print"
      class="bg-white w-full max-w-[800px] min-h-[1050px] shadow-sm p-16 font-sans text-slate-900 print:shadow-none print:p-12 border border-slate-100">
      <!-- Header -->
      <div class="flex justify-between items-start mb-16">
        <div>
          <div
            class="w-12 h-12 bg-indigo-600 text-white flex items-center justify-center rounded font-black text-xl mb-4">
            BL</div>
          <h1 class="text-3xl font-black tracking-tight mb-1 text-slate-900">TAX INVOICE</h1>
          <p class="font-mono text-xs text-slate-400">REFERENCE: {{ invoice?.invoiceNumber }}</p>
          <p class="text-[10px] text-slate-500 leading-relaxed italic pr-8">
            {{ invoice?.notes || 'Payment is requested within the due date specified above. Late payments may be subject to administrative fees as per the master agreement.' }}
          </p>
          <p class="text-xs text-slate-500">10117 Berlin, Deutschland</p>
        </div>
      </div>

      <!-- Billing Details -->
      <div class="grid grid-cols-2 gap-16 mb-16 border-t border-slate-100 pt-12">
        <div>
          <h3 class="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400 mb-4">Bill To</h3>
          <p class="text-lg font-bold text-slate-900 mb-1">{{ invoice?.clientName }}</p>
          <p class="text-xs text-slate-500 mb-3">{{ invoice?.clientEmail }}</p>
          <p class="text-xs text-slate-500 whitespace-pre-line leading-relaxed">{{ invoice?.clientAddress }}</p>
        </div>
        <div class="bg-slate-50 p-6 rounded">
          <h3
            class="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400 mb-4 border-b border-slate-200 pb-2">
            Document Details</h3>
          <div class="space-y-3">
            <div class="flex justify-between text-xs">
              <span class="text-slate-400 font-semibold uppercase tracking-wider">Issue Date</span>
              <span class="font-bold font-mono">{{ invoice?.date }}</span>
            </div>
            <div class="flex justify-between text-xs">
              <span class="text-slate-400 font-semibold uppercase tracking-wider">Payment Due</span>
              <span class="font-bold font-mono">{{ invoice?.dueDate }}</span>
            </div>
            <div class="flex justify-between text-xs pt-3 border-t border-slate-200">
              <span class="text-slate-400 font-semibold uppercase tracking-wider">Outstanding</span>
              <span class="text-lg font-bold font-mono text-slate-900">${{ balanceDue.toLocaleString() }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Table -->
      <table class="w-full mb-16">
        <thead>
          <tr class="text-[10px] uppercase tracking-[0.1em] font-bold text-slate-400 border-b-2 border-slate-900">
            <th class="py-4 text-left">Description of Services / Hardware</th>
            <th class="py-4 text-center w-20">Quantity</th>
            <th class="py-4 text-right w-32">Unit Price</th>
            <th class="py-4 text-right w-32">Subtotal</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="item in invoice?.items" :key="item.id">
            <td class="py-5 text-xs font-semibold pr-8 leading-relaxed">{{ item.description }}</td>
            <td class="py-5 text-center font-mono text-xs">{{ item.quantity }}</td>
            <td class="py-5 text-right font-mono text-xs">${{ item.rate.toLocaleString() }}</td>
            <td class="py-5 text-right font-bold text-xs tracking-tight">${{ (item.quantity *
              item.rate).toLocaleString() }}
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Footer Summary -->
      <div class="flex justify-end mb-24">
        <div class="w-72 space-y-3">
          <div class="flex justify-between text-xs">
            <span class="text-slate-400 font-semibold uppercase">Total Base Amount</span>
            <span class="font-bold font-mono">${{ subtotal.toLocaleString() }}</span>
          </div>
          <div class="flex justify-between text-xs">
            <span class="text-slate-400 font-semibold uppercase">Aggregate Payments</span>
            <span class="font-bold text-indigo-600 font-mono">- ${{ totalPaid.toLocaleString() }}</span>
          </div>
          <div class="pt-4 border-t border-slate-900 flex justify-between items-center">
            <span class="text-xs font-black uppercase tracking-widest text-slate-900">Net Due Balance</span>
            <span class="text-2xl font-bold font-mono tracking-tighter text-slate-900">${{ balanceDue.toLocaleString()
            }}</span>
          </div>
        </div>
      </div>

      <!-- Terms -->
      <div class="mt-auto pt-8 border-t border-slate-100">
        <div class="grid grid-cols-2 gap-12">
          <div>
            <p class="text-[9px] text-slate-400 uppercase tracking-widest mb-3 font-bold">Standard Terms & Conditions
            </p>
            <p class="text-[10px] text-slate-500 leading-relaxed italic pr-8">
              {{ invoice?.notes || 'Payment is requested within the due date specified above. Late payments may be subject to administrative fees as per the master agreement.' }}
            </p>
          </div>
          <div class="flex flex-col items-end">
            <p class="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-8 self-start">Verification Hash
            </p>
            <div class="w-full h-8 bg-slate-50 border border-slate-100 flex items-center px-3">
              <span class="text-[8px] font-mono text-slate-300 break-all uppercase">{{
                Math.random().toString(36).substring(2, 15) }}{{ Math.random().toString(36).substring(2, 15) }}</span>
            </div>
            <p class="text-[8px] text-slate-400 mt-2">DOCUMENT SYSTEM GENERATED</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
#invoice-to-print {
  /* Force HEX colors to avoid html2canvas oklch parsing errors */
  --tw-text-opacity: 1;
  --tw-bg-opacity: 1;
  --tw-border-opacity: 1;

  /* Override Tailwind 4 oklch variables for the print area */
  color: #0f172a;
  /* text-slate-900 fallback */
}

/* Specific color overrides for html2canvas compatibility */
#invoice-to-print :deep(.text-slate-900),
#invoice-to-print .text-slate-900 {
  color: #0f172a !important;
}

#invoice-to-print :deep(.text-slate-500),
#invoice-to-print .text-slate-500 {
  color: #64748b !important;
}

#invoice-to-print :deep(.text-slate-400),
#invoice-to-print .text-slate-400 {
  color: #94a3b8 !important;
}

#invoice-to-print :deep(.text-indigo-600),
#invoice-to-print .text-indigo-600 {
  color: #4f46e5 !important;
}

#invoice-to-print :deep(.bg-indigo-600),
#invoice-to-print .bg-indigo-600 {
  background-color: #4f46e5 !important;
}

#invoice-to-print :deep(.bg-slate-50),
#invoice-to-print .bg-slate-50 {
  background-color: #f8fafc !important;
}

#invoice-to-print :deep(.border-slate-100),
#invoice-to-print .border-slate-100 {
  border-color: #f1f5f9 !important;
}

#invoice-to-print :deep(.border-slate-200),
#invoice-to-print .border-slate-200 {
  border-color: #e2e8f0 !important;
}

#invoice-to-print :deep(.divide-slate-100)>*,
#invoice-to-print .divide-slate-100>* {
  border-color: #f1f5f9 !important;
}

@media print {
  .bg-slate-100 {
    background-color: transparent !important;
  }

  #invoice-to-print {
    box-shadow: none !important;
    border: none !important;
    padding: 0 !important;
  }
}
</style>

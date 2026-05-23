import { createRouter, createWebHistory } from 'vue-router';
import Dashboard from '@/views/Dashboard.vue';
import InvoiceList from '@/views/InvoiceList.vue';
import InvoiceEditor from '@/views/InvoiceEditor.vue';
import PrintPreview from '@/views/PrintPreview.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Dashboard },
    { path: '/invoices', component: InvoiceList },
    { path: '/invoices/new', component: InvoiceEditor },
    { path: '/invoices/edit/:id', component: InvoiceEditor },
    { path: '/invoices/print/:id', component: PrintPreview },
  ],
});

export default router;

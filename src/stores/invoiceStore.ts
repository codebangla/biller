import { defineStore } from "pinia";
import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface PaymentRecord {
  id: string;
  date: string;
  amount: number;
  method: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  date: string;
  dueDate: string;
  status: "Draft" | "Sent" | "Paid" | "Overdue";
  items: InvoiceItem[];
  payments: PaymentRecord[];
  notes: string;
}

export const useInvoiceStore = defineStore("invoice", {
  state: () => ({
    invoices: [] as Invoice[],
    totalCount: 0,
    totalPages: 0,
    stats: {
      totalPaid: 0,
      totalReceivable: 0,
      paidCount: 0,
      overdueCount: 0,
      totalInvoices: 0,
    },
    loading: false,
    error: null as string | null,
  }),
  getters: {
    getInvoiceById: (state) => (id: string) =>
      state.invoices.find((i) => i.id === id),
    totalReceivable: (state) => state.stats.totalReceivable,
    totalPaid: (state) => state.stats.totalPaid,
    totalCountInvoices: (state) => state.totalCount,
  },
  actions: {
    async fetchInvoices(
      params: {
        page?: number;
        limit?: number;
        search?: string;
        status?: string;
      } = {},
    ) {
      this.loading = true;
      this.error = null;
      try {
        const response = await api.get("/invoices", { params });
        // The server returns { data, total, page, limit, totalPages }
        this.invoices = response.data.data;
        this.totalCount = response.data.total;
        this.totalPages =
          response.data.totalPages ??
          Math.ceil(response.data.total / (params.limit || 10));
      } catch (err) {
        this.error = "Failed to fetch invoices";
        console.error(err);
      } finally {
        this.loading = false;
      }
    },
    async fetchStats() {
      try {
        const response = await api.get("/stats");
        this.stats = response.data;
      } catch (err) {
        console.error("Failed to fetch stats", err);
      }
    },
    async fetchInvoiceById(id: string) {
      this.loading = true;
      this.error = null;
      try {
        const response = await api.get(`/invoices/${id}`);
        const index = this.invoices.findIndex((i) => i.id === id);
        if (index !== -1) {
          this.invoices[index] = response.data;
        } else {
          this.invoices.push(response.data);
        }
        return response.data;
      } catch (err) {
        this.error = "Failed to fetch invoice";
        console.error(err);
        return null;
      } finally {
        this.loading = false;
      }
    },
    async saveInvoice(invoice: Invoice) {
      this.loading = true;
      this.error = null;
      try {
        if (invoice.id && this.invoices.find((i) => i.id === invoice.id)) {
          const response = await api.put(`/invoices/${invoice.id}`, invoice);
          const index = this.invoices.findIndex((i) => i.id === invoice.id);
          this.invoices[index] = response.data;
          return response.data;
        } else {
          const response = await api.post("/invoices", invoice);
          this.invoices.unshift(response.data);
          return response.data;
        }
      } catch (err) {
        this.error = "Failed to save invoice";
        console.error(err);
        return null;
      } finally {
        this.loading = false;
      }
    },
    async deleteInvoice(id: string) {
      this.loading = true;
      try {
        await api.delete(`/invoices/${id}`);
        this.invoices = this.invoices.filter((i) => i.id !== id);
      } catch (err) {
        this.error = "Failed to delete invoice";
        console.error(err);
      } finally {
        this.loading = false;
      }
    },
  },
});

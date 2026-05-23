import { ref, computed, watch, onMounted } from "vue";
import { useInvoiceStore, type Invoice } from "@/stores/invoiceStore";

export function useInvoices() {
  const store = useInvoiceStore();
  const page = ref(1);
  const pageSize = ref(10);
  const searchQuery = ref("");
  const statusFilter = ref<string>("");

  const fetchData = () => {
    store.fetchInvoices({
      page: page.value,
      limit: pageSize.value,
      search: searchQuery.value,
      status: statusFilter.value,
    });
  };

  onMounted(() => {
    fetchData();
  });

  // Watch for changes and refetch
  watch([page, searchQuery, statusFilter], () => {
    fetchData();
  });

  // Reset to page 1 on filter change
  watch([searchQuery, statusFilter], () => {
    page.value = 1;
  });

  const totalItems = computed(() => store.totalCount);
  const totalPages = computed(
    () => store.totalPages || Math.ceil(totalItems.value / pageSize.value),
  );

  const nextPage = () => {
    if (page.value < totalPages.value) page.value++;
  };

  const prevPage = () => {
    if (page.value > 1) page.value--;
  };

  return {
    invoices: computed(() => store.invoices),
    page,
    pageSize,
    totalPages,
    totalItems,
    searchQuery,
    statusFilter,
    nextPage,
    prevPage,
    loading: computed(() => store.loading),
    error: computed(() => store.error),
    refresh: fetchData,
  };
}

export interface DashboardSummary {
  totalItems: number;
  lowStockItems: number;
  expiringSoonItems: number;
  totalStockValue: number;
  totalPurchaseOrders: number;
  pendingGRN: number;
  outOfStock: number;
  totalSuppliers: number;
  avgStockTurnover: number;
  pendingRequisitions: number;
}

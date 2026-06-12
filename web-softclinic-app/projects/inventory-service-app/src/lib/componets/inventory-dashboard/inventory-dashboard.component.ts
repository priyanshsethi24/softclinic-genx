import { Component, OnInit } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { InventoryDashboardService } from "../../services/inventory-dashboard.service";
import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";

@Component({
  selector: "inv-inventory-dashboard",
  templateUrl: "./inventory-dashboard.component.html",
  styleUrls: ["./inventory-dashboard.component.css"],
})
export class InventoryDashboardComponent implements OnInit {
  totalItems: number = 0;
  lowStockItems: number = 0;
  expiringSoonItems: number = 0;
  totalStockValue: number = 0;
  totalPurchaseOrders: number = 0;
  pendingGRN: number = 0;
  outOfStock: number = 0;
  totalSuppliers: number = 0;
  avgStockTurnover: number = 0;
  pendingRequisitions: number = 0;
  stockChartData: any[] = [];
  categoryChartData: any[] = [];
  expiryChartData: any[] = [];
  facilityId: string;
  isLoading: boolean = true;

  colorScheme = {
    domain: [
      "#5B9BD5",
      "#ED7D31",
      "#A5A5A5",
      "#FFC000",
      "#4472C4",
      "#70AD47",
      "#264478",
      "#9E480E",
      "#636363",
      "#997300",
    ],
  };

  showStockTable = false;
  showCategoryTable = false;
  showExpiryTable = false;
  showMonthlyTable = false;
  showSupplierTable = false;
  showMovementTable = false;

  monthlyPurchaseData: any[] = [];
  topSuppliersData: any[] = [];
  stockMovementData: any[] = [];

  row1Widgets: string[] = ["stock", "category", "expiry"];
  row2Widgets: string[] = ["monthly", "supplier", "movement"];

  constructor(
    private spinner: NgxSpinnerService,
    private dashboardService: InventoryDashboardService
  ) {}

  toggleStockView(): void {
    this.showStockTable = !this.showStockTable;
  }

  toggleCategoryView(): void {
    this.showCategoryTable = !this.showCategoryTable;
  }

  toggleExpiryView(): void {
    this.showExpiryTable = !this.showExpiryTable;
  }

  toggleMonthlyView(): void {
    this.showMonthlyTable = !this.showMonthlyTable;
  }

  toggleSupplierView(): void {
    this.showSupplierTable = !this.showSupplierTable;
  }

  toggleMovementView(): void {
    this.showMovementTable = !this.showMovementTable;
  }

  onDropRow1(event: CdkDragDrop<string[]>): void {
    moveItemInArray(this.row1Widgets, event.previousIndex, event.currentIndex);
  }

  onDropRow2(event: CdkDragDrop<string[]>): void {
    moveItemInArray(this.row2Widgets, event.previousIndex, event.currentIndex);
  }

  async ngOnInit(): Promise<void> {
    this.facilityId = localStorage.getItem("facilityId") || "";
    await this.loadDashboardData();
    this.isLoading = false;
  }

  async loadDashboardData(): Promise<void> {
    try {
      this.spinner.show();

      const [
        summary,
        stockLevels,
        categories,
        expiry,
        purchases,
        suppliers,
        movement,
      ] = await Promise.all([
        this.dashboardService.getDashboardSummary(this.facilityId),
        this.dashboardService.getStockLevels(this.facilityId),
        this.dashboardService.getCategoryDistribution(this.facilityId),
        this.dashboardService.getExpiryAnalysis(this.facilityId),
        this.dashboardService.getMonthlyPurchases(this.facilityId),
        this.dashboardService.getTopSuppliers(this.facilityId),
        this.dashboardService.getStockMovement(this.facilityId),
      ]);

      if (summary) {
        this.totalItems = summary.totalItems || 0;
        this.lowStockItems = summary.lowStockItems || 0;
        this.expiringSoonItems = summary.expiringSoonItems || 0;
        this.totalStockValue = summary.totalStockValue || 0;
        this.totalPurchaseOrders = summary.totalPurchaseOrders || 0;
        this.pendingGRN = summary.pendingGRN || 0;
        this.outOfStock = summary.outOfStock || 0;
        this.totalSuppliers = summary.totalSuppliers || 0;
        this.avgStockTurnover = summary.avgStockTurnover || 0;
        this.pendingRequisitions = summary.pendingRequisitions || 0;
      }

      this.stockChartData = stockLevels || [];
      this.categoryChartData = categories || [];
      this.expiryChartData = expiry || [];
      this.monthlyPurchaseData = purchases || [];
      this.topSuppliersData = suppliers || [];
      this.stockMovementData = movement || [];
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      this.spinner.hide();
    }
  }

  async refreshDashboard(): Promise<void> {
    if (this.facilityId) {
      await this.loadDashboardData();
    }
  }
}

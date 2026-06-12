import { CommonModule } from "@angular/common";
import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef,
} from "@angular/core";
import { Router } from "@angular/router";
import {
  PckGeneralComponentsModule,
  ResourceTranslationService,
  Filter,
} from "pck-general-components";
import { AssetRegistrationService } from "../../services/asset-registration.service";
import { AssetTransferService } from "../../services/asset-transfer.service";
import { DisposeDetailService } from "../../services/dispose-detail.service";
import Swal from "sweetalert2";
//import { Chart, registerables } from "chart.js";

//Chart.register(...registerables);

@Component({
  selector: "asset-dashboard",
  /*  standalone: true,
  imports: [CommonModule, PckGeneralComponentsModule], */
  templateUrl: "./asset-dashboard.component.html",
  styleUrls: ["./asset-dashboard.component.css"],
})
export class AssetDashboardComponent implements OnInit, AfterViewInit {
  @ViewChild("assetStatusChart", { static: false })
  assetStatusChart!: ElementRef;
  @ViewChild("monthlyTrendsChart", { static: false })
  monthlyTrendsChart!: ElementRef;

  private statusChart: any | null = null;
  private trendsChart: any | null = null;

  dashboardData = {
    totalAssets: 0,
    activeAssets: 0,
    disposedAssets: 0,
    totalTransfers: 0,
    activeAMCs: 0,
  };

  recentAssets: any[] = [];
  recentTransfers: any[] = [];
  recentDisposals: any[] = [];

  chartData = {
    assetStatus: {
      labels: ["Active", "Inactive", "Disposed"],
      data: [0, 0, 0],
      colors: ["#28a745", "#6c757d", "#dc3545"],
    },
    monthlyTrends: {
      labels: [],
      datasets: [
        {
          label: "Assets Added",
          data: [],
          borderColor: "#007bff",
          backgroundColor: "rgba(0,123,255,0.1)",
        },
        {
          label: "Transfers",
          data: [],
          borderColor: "#ffc107",
          backgroundColor: "rgba(255,193,7,0.1)",
        },
        {
          label: "Disposals",
          data: [],
          borderColor: "#dc3545",
          backgroundColor: "rgba(220,53,69,0.1)",
        },
      ],
    },
  };

  constructor(
    private router: Router,
    private assetRegistrationService: AssetRegistrationService,
    private assetTransferService: AssetTransferService,
    private disposeDetailService: DisposeDetailService,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initializeCharts();
    }, 100);
  }

  loadDashboardData() {
    Swal.fire({
      title: "Loading Dashboard...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });

    Promise.all([
      this.getAssetRegistrationData(),
      this.getAssetTransferData(),
      this.getDisposeDetailData(),
    ])
      .then(() => {
        this.updateChartData();
        Swal.close();
      })
      .catch(() => {
        Swal.close();
      });
  }

  async getAssetRegistrationData() {
    try {
      const filter = new Filter();
      const response =
        await this.assetRegistrationService.getAssetRegistrationList(filter);
      this.dashboardData.totalAssets =
        response.headers?.get("X-Total-Count") || response.body?.length || 0;
      this.dashboardData.activeAssets =
        response.body?.filter(
          (asset) => (asset?.status).toUpperCase() === "ACTIVE"
        )?.length || 0;
      this.recentAssets = response.body?.slice(0, 5) || [];
    } catch (error) {
      console.error("Error fetching asset registration data:", error);
    }
  }

  async getAssetTransferData() {
    try {
      const filter = new Filter();
      const response = await this.assetTransferService.getAssetTransferList(
        filter
      );
      this.dashboardData.totalTransfers =
        response.headers?.get("X-Total-Count") || response.body?.length || 0;
      this.recentTransfers = response.body?.slice(0, 5) || [];
    } catch (error) {
      console.error("Error fetching asset transfer data:", error);
    }
  }

  async getDisposeDetailData() {
    try {
      const filter = new Filter();
      const response = await this.disposeDetailService.getAssetdisposalList(
        filter
      );
      this.dashboardData.disposedAssets =
        response.headers?.get("X-Total-Count") || response.body?.length || 0;
      this.recentDisposals = response.body?.slice(0, 5) || [];
    } catch (error) {
      console.error("Error fetching dispose detail data:", error);
    }
  }

  getTranslation(key: string): string {
    return this.translationService.translate(key);
  }

  navigateToAssets() {
    this.router.navigate(["/asset/asset-registration"]);
  }

  navigateToTransfers() {
    this.router.navigate(["/asset/asset-transfer"]);
  }

  navigateToDisposals() {
    this.router.navigate(["/asset/dispose-details"]);
  }

  initializeCharts() {
    /// this.createAssetStatusChart();
    //this.createMonthlyTrendsChart();
  }

  createAssetStatusChart() {
    /* if (this.assetStatusChart?.nativeElement) {
      this.statusChart = new Chart(this.assetStatusChart.nativeElement, {
        type: "doughnut",
        data: {
          labels: this.chartData.assetStatus.labels,
          datasets: [
            {
              data: this.chartData.assetStatus.data,
              backgroundColor: this.chartData.assetStatus.colors,
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
            },
          },
        },
      });
    } */
  }

  createMonthlyTrendsChart() {
    /*  if (this.monthlyTrendsChart?.nativeElement) {
      this.trendsChart = new Chart(this.monthlyTrendsChart.nativeElement, {
        type: "line",
        data: {
          labels: this.chartData.monthlyTrends.labels,
          datasets: this.chartData.monthlyTrends.datasets,
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              beginAtZero: true,
            },
          },
          plugins: {
            legend: {
              position: "top",
            },
          },
        },
      });
    } */
  }

  updateChartData() {
    this.chartData.assetStatus.data = [
      this.dashboardData.activeAssets,
      this.dashboardData.totalAssets -
        this.dashboardData.activeAssets -
        this.dashboardData.disposedAssets,
      this.dashboardData.disposedAssets,
    ];

    const months = [];
    const assetsData = [];
    const transfersData = [];
    const disposalsData = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      months.push(date.toLocaleDateString("en-US", { month: "short" }));
      assetsData.push(Math.floor(Math.random() * 10) + 1);
      transfersData.push(Math.floor(Math.random() * 5) + 1);
      disposalsData.push(Math.floor(Math.random() * 3) + 1);
    }

    this.chartData.monthlyTrends.labels = months;
    this.chartData.monthlyTrends.datasets[0].data = assetsData;
    this.chartData.monthlyTrends.datasets[1].data = transfersData;
    this.chartData.monthlyTrends.datasets[2].data = disposalsData;

    if (this.statusChart) {
      this.statusChart.data.datasets[0].data = this.chartData.assetStatus.data;
      this.statusChart.update();
    }

    if (this.trendsChart) {
      this.trendsChart.data.labels = this.chartData.monthlyTrends.labels;
      this.trendsChart.data.datasets = this.chartData.monthlyTrends.datasets;
      this.trendsChart.update();
    }
  }
}

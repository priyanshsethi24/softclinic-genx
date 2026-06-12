import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { EnvironmentService } from "pck-api";
import { ResourceTranslationService } from "pck-general-components";
import { InventoryRestService } from "./base/inventory-rest-service";
import { DashboardSummary } from "../models/dashboard-summary.model";

@Injectable({
  providedIn: "root",
})
export class InventoryDashboardService extends InventoryRestService {
  public baseUrl: string;

  constructor(
    public http: HttpClient,
    public environmentService: EnvironmentService,
    public translationService: ResourceTranslationService
  ) {
    super(http, environmentService, translationService);
    //this.baseUrl = this.environmentService.inventoryServiceUrl.replace('/api/inventory', '/inventory/api');
  }

  async getDashboardSummary(facilityId?: string): Promise<DashboardSummary> {
    const url = `${
      this.environmentService.inventoryServiceUrl
    }/dashboard/summary${facilityId ? `?facilityId=${facilityId}` : ""}`;
    return this.http.get<DashboardSummary>(url).toPromise();
  }

  async getStockLevels(
    facilityId?: string,
    limit: number = 10
  ): Promise<any[]> {
    const url = `${this.baseUrl}/dashboard/stock-levels?limit=${limit}${
      facilityId ? `&facilityId=${facilityId}` : ""
    }`;
    return this.http.get<any[]>(url).toPromise();
  }

  async getCategoryDistribution(facilityId?: string): Promise<any[]> {
    const url = `${this.baseUrl}/dashboard/category-distribution${
      facilityId ? `?facilityId=${facilityId}` : ""
    }`;
    return this.http.get<any[]>(url).toPromise();
  }

  async getExpiryAnalysis(facilityId?: string): Promise<any[]> {
    const url = `${this.baseUrl}/dashboard/expiry-analysis${
      facilityId ? `?facilityId=${facilityId}` : ""
    }`;
    return this.http.get<any[]>(url).toPromise();
  }

  async getMonthlyPurchases(
    facilityId?: string,
    months: number = 6
  ): Promise<any[]> {
    const url = `${this.baseUrl}/dashboard/monthly-purchases?months=${months}${
      facilityId ? `&facilityId=${facilityId}` : ""
    }`;
    return this.http.get<any[]>(url).toPromise();
  }

  async getTopSuppliers(
    facilityId?: string,
    limit: number = 5
  ): Promise<any[]> {
    const url = `${this.baseUrl}/dashboard/top-suppliers?limit=${limit}${
      facilityId ? `&facilityId=${facilityId}` : ""
    }`;
    return this.http.get<any[]>(url).toPromise();
  }

  async getStockMovement(
    facilityId?: string,
    period: string = "monthly"
  ): Promise<any[]> {
    const url = `${this.baseUrl}/dashboard/stock-movement?period=${period}${
      facilityId ? `&facilityId=${facilityId}` : ""
    }`;
    return this.http.get<any[]>(url).toPromise();
  }
}

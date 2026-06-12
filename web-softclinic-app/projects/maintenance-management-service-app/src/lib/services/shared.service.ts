import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService, PublicRestService, RestService } from 'pck-api';
import { CommonDropdownModel, Filter, ResourceTranslationService } from 'pck-general-components';
import { staticMastermodel } from '../models/static-master.model';
import { BehaviorSubject } from 'rxjs';

@Injectable()
export class SharedService extends PublicRestService {

  public branchListRightsWise = new BehaviorSubject<any[]>([]);

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService,
    public translationService: ResourceTranslationService
  ) {
    super(http)
  }

  getStaticgeneralmasterlistbyIds(guids: string[]): Promise<any[]> {
    const url = this.environmentData.maintenanceManagementServiceUrl + `/staticgeneralmaster/getstaticgeneralmasterlistbyIds`;
    return super.post<any[]>(url, guids).catch(error => {
      console.error('Error in getStaticgeneralmasterlistbyIds:', error);
      return [];
    });
  }

  createStaticgeneralmaster(entity: staticMastermodel): Promise<void> {
    var url = this.environmentData.maintenanceManagementServiceUrl + `/staticgeneralmaster/`;
    return this.post(url, entity);
  }

  updateStaticgeneralmaster(id: string, entity: staticMastermodel): Promise<void> {
    var url = this.environmentData.maintenanceManagementServiceUrl + `/staticgeneralmaster/${entity.id}`;
    return this.put(url, entity);
  }

  getStaticgeneralmasterlistbyIdsFromVehicle(guids: string[]): Promise<any[]> {
    const url = this.environmentData.maintenanceManagementServiceUrl + `/staticgeneralmaster/getstaticgeneralmasterlistbyIds`;

    return super.post<any[]>(url, guids).catch(error => {
      console.error('Error in getStaticgeneralmasterlistbyIdsFromVehicle:', error);
      return [];
    });
  }

  getTaskListBasedOnModelIdManufacturerId(manufacturerId: string): Promise<any[]> {
    const url = this.environmentData.maintenanceManagementServiceUrl + `/modelpreventivemaintenance/getTaskListByModelIdManufacturerId?manufacturerId=${manufacturerId}`;
    return super.get<any[]>(url).catch(error => {
      console.error('Error in getTaskListBasedOnModelIdManufacturerId:', error);
      return [];
    });
  }

  getTaskListBasedOnAssetID(assetId: string): Promise<any[]> {
    const url = this.environmentData.maintenanceManagementServiceUrl + `/modelpreventivemaintenance/gettasklistbymodelidmanufacturerid?assetid=${assetId}`;
    return super.get<any[]>(url).catch(error => {
      console.error('Error in getTaskListBasedOnModelIdManufacturerId:', error);
      return [];
    });
  }

  getVehicleDataByIds(guids: string[]): Promise<any[]> {
    // const url = this.environmentData.vehicleserviceUrl + `/vehicleregistration/GetAllVehicleRegistrationDataByIds`;
    const url = this.environmentData.maintenanceManagementServiceUrl + `/vehicleregistration/GetAllVehicleRegistrationDataByIds`;
    return super.post<any[]>(url, guids);
  }

  getbranchlistByUserID(userId: string): Promise<HttpResponse<any>> {
    let url = `${this.environmentData.maintenanceManagementServiceUrl}/branchmaster/getbranchlistByUserID?userId=${userId}`;
    // let url = `${this.environmentData.vehicleserviceUrl}/branchmaster/getbranchlistByUserID?userId=${userId}`;

    return super.getResponse<any>(url);
  }

  getBranchesPermissionWise(userId: string): Promise<HttpResponse<any>> {
    const timestamp = Date.now();
    // let url = `${this.environmentData.vehicleserviceUrl}/branchmaster/getByUserID/${userId}?t=${timestamp}`;
    let url = `${this.environmentData.maintenanceManagementServiceUrl}/branchmaster/getByUserID/${userId}?t=${timestamp}`;
    return super.getResponse<any>(url);
  }

  manufacturervendorsOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata(`${this.environmentData.InventoryServiceODataUrl}/manufacturervendors`, '', filter, selector, skipDeleted);
  }

  getItemNameSearch(filter: string): Promise<HttpResponse<any>> {
    let url = `${this.environmentData.inventoryServiceUrl}/item/getItemInfoByItemType?filter=` + filter + '&itemtype=MEDICALEQUIPMENTS';
    return super.getResponse<any>(url);
  }

  getitem(id: string): Promise<any> {
    let url = `${this.environmentData.inventoryServiceUrl}/item/${id}`;
    return super.get<any>(url);
  }

  itemCategoriesFetchOdatsa(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.InventoryServiceODataUrl,
      "/itemcategories",
      filter,
      selector,
      skipDeleted
    );
  }
  getfacilitylist(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/facilities",
      filter,
      selector,
      skipDeleted
    );
  }

  getItemsDetailsByIds(itemIds: string[]): Promise<any> {
    var url = `${this.environmentData.inventoryServiceUrl}/item/getItemsDetailsByIds/`;
    return super.post<any>(url, itemIds); // send as JSON body
  }

  getAssetNameData(filter?: string): Promise<any> {
    let url = `${this.environmentData.assetServiceUrl}/asset/GetAssetNameData`;
    return this.get<any>(url);
  }

  getAssetNameFilter(filter: string): Promise<HttpResponse<any>> {
    let url = `${this.environmentData.assetServiceUrl}/asset/getassetnamefilter?filter=` + filter;
    return super.getResponse<any>(url);
  }

  getAssetById(id: string): Promise<any> {
    var path = `${this.environmentData.assetServiceUrl}/asset/${id}`;
    return this.get<any>(path);
  }
}
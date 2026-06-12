import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService, PublicRestService } from "pck-api";
import {
  CommonDropdownModel,
  CustomFilterModel,
  Filter,
} from "pck-general-components";
import { ItemClosingStockDetailsModel } from "../models/item-closing-stock-details-model";
import { GoodReceiptModel } from "../models/goods-receipt-model";
import { ManufacturervendorModel } from "../models/manufacturervendor-model";
import { ItemAddDrugModel } from "../models/item-drug-add-model";
import { BehaviorSubject } from "rxjs";
@Injectable()
export class SharedService extends PublicRestService {
  combinationDrug: boolean = false;
  drugData = new BehaviorSubject(null);
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService,
  ) {
    super(http);
  }

  getBaseUOMList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/uommasters",
      filter,
      selector,
      skipDeleted,
    );
  }


  getItemTypeList(): Promise<any> {
    var url =
      this.environmentData.inventoryServiceUrl + `/itemcategory/itemtype`;
    return super.get<any>(url);
  }

  getFacilityList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/Facilities",
      filter,
      selector,
      skipDeleted,
    );
  }
  getLocationListExpan(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted,
      expand,
    );
  }

  fetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted,
    );
  }

  getfacilitylist(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/facilities",
      filter,
      selector,
      skipDeleted,
    );
  }

  getFacility(id: string): Promise<any> {
    let url = this.environmentData.commonServiceUrl + `/facilitys/${id}`;
    return super.get<any>(url);
  }

  getbankList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.accountingserviceODataUrl,
      "/banks",
      filter,
      selector,
      skipDeleted,
    );
  }

  fetch_Enum_From_stockIssueMethod(enumType: string): Promise<any> {
    var url =
      this.environmentData.inventoryServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  fetch_Enum_From_item(enumType: string): Promise<any> {
    var url =
      this.environmentData.inventoryServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  gettax(id: string): Promise<any> {
    let url = this.environmentData.accountingserviceUrl + `/taxcomponent/${id}`;
    return super.get<any>(url);
  }

  gettaxdeails(id: string): Promise<any> {
    let url = this.environmentData.accountingserviceUrl + `/taxcomponent/gettaxbyname?tax=${id}`;
    return super.get<any>(url);
  }

  fetchDrugsOdata(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.PharmacyServiceODataUrl,
      "/drugs",
      filter,
      selector,
      skipDeleted,
    );
  }

  fetchItemTenantMasterOData(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.InventoryServiceODataUrl,
      "/itemtenantmaster",
      filter,
      selector,
      skipDeleted,
    );
  }

  getParentHierarcyName(id: string): Promise<any> {
    var url =
      this.environmentData.commonServiceUrl +
      `/locations/getparenthierarcyname?locationId=` +
      id;
    return super.get<any>(url);
  }

  getDurationUOMList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any[]> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/uommasters",
      filter,
      selector,
      skipDeleted,
    );
  }

  fetchDrugClasses(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.PharmacyServiceODataUrl,
      "/drugclasses",
      filter,
      selector,
      skipDeleted,
    );
  }

  getuserlist(
    responseField: string = "",
    fieldName: string = "",
    fieldValue: string = "",
  ): Promise<CommonDropdownModel[]> {
    var filterModel = new CustomFilterModel(responseField, true);
    filterModel.addItem(fieldName, fieldValue);

    let url =
      this.environmentData.UserServiceUrl +
      `/users/basicinfo?filter=` +
      JSON.stringify(filterModel);
    return super.get<CommonDropdownModel[]>(url);
  }

  getClostingStock(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.InventoryServiceODataUrl,
      "/itemclosingstockdetails",
      filter,
      selector,
      skipDeleted,
    );
  }

  getStoreList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.InventoryServiceODataUrl,
      "/storemasters",
      filter,
      selector,
      skipDeleted,
    );
  }

  getCountryList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/countries",
      filter,
      selector,
      skipDeleted,
    );
  }

  getStateList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/states",
      filter,
      selector,
      skipDeleted,
    );
  }
  getStatetViseCityList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/cities",
      filter,
      selector,
      skipDeleted,
    );
  }

  getUOMList(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/uommasters", filter, selector, skipDeleted);
  }

  getBussinessAcctountDetailsByTenantId(tenantId: string) {
    let url =
      this.environmentData.businessAccountserviceUrl +
      `/businessaccount/${tenantId}`;
    return super.get<any>(url);
  }

  getStoreMaster(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any[]> {
    return super.FETCH_ODATA(
      this.environmentData.InventoryServiceODataUrl,
      "/storemasters",
      filter,
      selector,
      skipDeleted,
    );
  }

  getVendorsSupplier(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any[]> {
    return super.FETCH_ODATA(
      this.environmentData.InventoryServiceODataUrl,
      "/manufacturervendors",
      filter,
      selector,
      skipDeleted,
    );
  }

  getItemsData(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.InventoryServiceODataUrl,
      "/items",
      filter,
      selector,
      skipDeleted,
    );
  }

  getItemsCategoryData(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.InventoryServiceODataUrl,
      "/itemcategories",
      filter,
      selector,
      skipDeleted,
    );
  }

  getEmployee(id: string): Promise<any> {
    let url = this.environmentData.Hrserviceurl + `/employeemasters/${id}`;
    return super.get<any>(url);
  }

  //   gettaxs(): Promise<HttpResponse<any>> {
  //     let url = this.environmentData.accountingserviceODataUrl + "/taxes";
  //     return super.getResponse<any>(url);
  //   }

  gettaxs(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.accountingserviceODataUrl,
      "/taxes",
      filter,
      selector,
      skipDeleted,
    );
  }

  GstReportdata(
    filter: Filter,
    fromDate: string,
    toDate: string,
  ): Promise<any> {
    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}`;
    const url = `${this.environmentData.PharmacyServiceUrl}/Requisitionentry/salesGstReport?${queryString}`;
    return super.getResponse<any>(url);
  }

  PurchaseReportdata(
    filter: Filter,
    fromDate: string,
    toDate: string,
  ): Promise<any> {
    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}`;
    const url = `${this.environmentData.inventoryServiceUrl}/PurchaseOrder/purchaseGstReport?${queryString}`;
    return super.getResponse<any>(url);
  }

  getSearchItem(term, type) {
    if (type == "itemCategory") {
      return super.fetch_Odata(
        this.environmentData.InventoryServiceODataUrl,
        "/itemcategories",
        "contains(tolower((name)),tolower('" + term + "'))",
        "*",
        false,
      );
    }
    if (type == "itemName") {
      let url =
        this.environmentData.inventoryServiceUrl +
        "/item/getitemmasterinfolist?filter=" +
        term;
      return super.getResponse<any>(url);

      //return super.fetch_Odata(this.environmentData.InventoryServiceODataUrl, "/items", "contains(tolower((name)),tolower('" + term + "'))", "*", false);
    }
  }

  getItemTax(
    facilityId,
    itemId,
    taxType,
    itemCategory,
  ): Promise<HttpResponse<any>> {
    let url =
      this.environmentData.inventoryServiceUrl +
      "/taxconfiguration/getTaxByFacilityId?facilityId=" +
      facilityId +
      "&itemId=" +
      itemId +
      "&applicableTo=" +
      taxType +
      "&itemCategoryId=" +
      itemCategory;
    return super.getResponse<any>(url);
  }

  getStockBatch(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.InventoryServiceODataUrl,
      "/itemclosingstockdetails",
      filter,
      selector,
      skipDeleted,
    );
  }

  getBaseCurrencyList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/currencymasters",
      filter,
      selector,
      skipDeleted,
    );
  }

  getGRNNo(term) {
    return super.fetch_Odata(
      this.environmentData.InventoryServiceODataUrl,
      "/goodsReceiptNotes",
      "contains(tolower((Code)),tolower('" + term + "'))",
      "*",
      false,
    );
  }

  getBatchFromItem(itemId) {
    let url =
      this.environmentData.inventoryServiceUrl +
      "/GoodsReceiptNote/getbatchbystockcode?stockitemcode=" +
      itemId;
    return super.getResponse<any>(url);
  }

  getFacilityInfo(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/facilities",
      filter,
      selector,
      skipDeleted,
    );
  }

  getDiscountType(): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/general/enumsbytype/DiscountMethod`;
    return super.get<CommonDropdownModel[]>(url);
  }

  getItemClosginBatch(grnId, term) {
    let url =
      this.environmentData.inventoryServiceUrl +
      "/GoodsReceiptNote/getbygrnitemid?id=" +
      grnId +
      "&term=" +
      term;
    return super.getResponse<any>(url);
  }

  getItemNameSearch(facilityId, storeId, term): Promise<any> {
    let url =
      this.environmentData.inventoryServiceUrl +
      "/ItemClosingStockDetails/getbyitem?facilityId=" +
      facilityId +
      "&storeId=" +
      storeId +
      "&term=" +
      term;
    return super.getResponse<any>(url);
  }

  getSystemSetting(userid: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/userpreferences/findbymodname?id=` +
      userid;
    return super.get<any>(url);
  }

  getitemdata(itemid: string): Promise<any> {
    var url =
      this.environmentData.inventoryServiceUrl +
      `/Item/getitembyid/` +
      itemid;
    return super.get<any>(url);
  }

  getItemName(
    filter: Filter,
    storeId: string = "",
    itemId: string = "",
    facilityId: string = "",
  ): Promise<HttpResponse<ItemClosingStockDetailsModel>> {
    let url =
      this.environmentData.inventoryServiceUrl +
      "/ItemClosingStockDetails/ItemStockDetails?storeId=" +
      storeId +
      "&itemId=" +
      itemId +
      "&facilityId=" +
      facilityId +
      "&" +
      filter.getQueryString();
    return super.getResponse<ItemClosingStockDetailsModel>(url);
  }
  getUommasters(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/uommasters",
      filter,
      selector,
      skipDeleted,
    );
  }

  checkSameCatItem(facilitId: string, itemId: string): Promise<any> {
    let url =
      this.environmentData.inventoryServiceUrl +
      "/TaxConfiguration/getTaxByFacilityIdandItemId?facilityId=" +
      facilitId +
      "&itemId=" +
      itemId;
    return super.getResponse<any>(url);
  }

  getGstReports(
    filter: Filter,
    storeId: string = "",
    facilityId: string = "",
    fromDate: string = "",
    toDate: string = "",
  ): Promise<HttpResponse<GoodReceiptModel>> {
    if (fromDate != "") {
      fromDate = new Date(fromDate).toDateString();
    }
    if (toDate != "") {
      toDate = new Date(toDate).toDateString();
    }
    let url =
      this.environmentData.inventoryServiceUrl +
      "/GoodsReceiptNote/getbyGstReports?storeId=" +
      storeId +
      "&facilityId=" +
      facilityId +
      "&fromDate=" +
      fromDate +
      "&toDate=" +
      toDate +
      "&" +
      filter.getQueryString();
    return super.getResponse<GoodReceiptModel>(url);
  }

  getManufacturervendor(id: string): Promise<ManufacturervendorModel> {
    let url =
      this.environmentData.inventoryServiceUrl + `/Manufacturervendor/${id}`;
    return super.get<ManufacturervendorModel>(url);
  }

  getItemNameNew(
    filter: Filter,
    storeId: string = "",
    itemId: string = "",
    facilityId: string = "",
  ): Promise<HttpResponse<ItemClosingStockDetailsModel>> {
    let url =
      this.environmentData.inventoryServiceUrl +
      "/ItemClosingStockDetails/ItemStock?storeId=" +
      storeId +
      "&facilityId=" +
      facilityId +
      "&itemId=" +
      itemId +
      "&" +
      filter.getQueryString();
    return super.getResponse<ItemClosingStockDetailsModel>(url);
  }

  GetTaxConfigurations(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.InventoryServiceODataUrl,
      "/taxConfigurations",
      filter,
      selector,
      skipDeleted,
    );
  }

  getUser(id: string): Promise<any> {
    let url = this.environmentData.UserServiceUrl + `/users/${id}`;
    return super.get<any>(url);
  }

  getUserListDistinct(userIds: string[]): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      "/Users/getUserListByids?filter=" +
      userIds.toString();
    return super.get<any>(url);
  }

  getUserPreference(userid: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/userpreferences/findbymodname?id=` +
      userid;
    return super.get<any>(url);
  }

  getStockSearch(term: string) {
    var url =
      this.environmentData.inventoryServiceUrl +
      `/itemclosingstockdetails/basicinfo?name=` +
      term +
      ``;
    return super.get<any>(url);
  }

  getDepartmentList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/departments",
      filter,
      selector,
      skipDeleted,
    );
  }

  getRequisitionList(
    filter: Filter,
    selectedId: string = "",
    selectedPatientId: string = "",
    selectedFacilityId: string = "",
    selectedClinicId: string = "",
    selectedDoctorId: string = "",
    selectedServiceId: string = "",
    selectedDepartmentId: string = "",
    selectedStatus: string = "",
    fromdate: string = "",
    todate: string = "",
    selectedStoreId: string = "",
  ): Promise<any> {
    if (fromdate != "") {
      fromdate = new Date(fromdate).toDateString();
    }
    if (todate != "") {
      todate = new Date(todate).toDateString();
    }
    var url =
      this.environmentData.PharmacyServiceUrl +
      `/Requisitionentry?selectedId=` +
      selectedId +
      `&patientId=` +
      selectedPatientId +
      `&facilityId=` +
      selectedFacilityId +
      `&clinicId=` +
      selectedClinicId +
      `&doctorId=` +
      selectedDoctorId +
      `&serviceId=` +
      selectedServiceId +
      `&departmentId=` +
      selectedDepartmentId +
      "&visitType=" +
      selectedStatus +
      "&fromdate=" +
      fromdate +
      "&todate=" +
      todate +
      "&storeId=" +
      selectedStoreId +
      "&" +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }

  // getPatientListDistinct(patientIds: string[]): Promise<any> {
  //   var url =
  //     this.environmentData.patientServiceUrl +
  //     "/PatientRegistration/getencpatientlistbyids?filter=" +
  //     patientIds.toString();
  //   return super.get<any>(url);
  // }

  getPatientListDistinct(patientIds: string[]): Promise<void> {
    var url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getbulkpatientListData/";
    return super.post<any>(url, patientIds.toString());
  }

  getManufacturerVendor(patientIds: string[]): Promise<void> {
    var url =
      this.environmentData.inventoryServiceUrl +
      "/ManufacturerVendor/manufacturervendorsdata/";
    return super.post<any>(url, patientIds.toString());
  }

  getPONo(term) {
    return super.fetch_Odata(
      this.environmentData.InventoryServiceODataUrl,
      "/purchaseorders",
      "contains(tolower((Code)),tolower('" + term + "'))",
      "*",
      false,
    );
  }

  getServicesfetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/services",
      filter,
      selector,
      skipDeleted,
    );
  }

  getServicesTypefetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/servicetypemasters",
      filter,
      selector,
      skipDeleted,
    );
  }

  getDispEntryList(
    filter: Filter,
    selectedId: string = "",
    selectedPatientId: string = "",
    selectedFacilityId: string = "",
    selectedClinicId: string = "",
    selectedDoctorId: string = "",
    selectedServiceId: string = "",
    selectedDepartmentId: string = "",
    selectedStatus: string = "",
    fromdate: string = "",
    todate: string = "",
    selectedStoreId: string = "",
  ): Promise<any> {
    if (fromdate != "") {
      fromdate = new Date(fromdate).toDateString();
    }
    if (todate != "") {
      todate = new Date(todate).toDateString();
    }
    var url =
      this.environmentData.PharmacyServiceUrl +
      `/pharmacyreturn?selectedId=` +
      selectedId +
      `&patientId=` +
      selectedPatientId +
      `&facilityId=` +
      selectedFacilityId +
      `&clinicId=` +
      selectedClinicId +
      `&doctorId=` +
      selectedDoctorId +
      `&serviceId=` +
      selectedServiceId +
      `&departmentId=` +
      selectedDepartmentId +
      "&visitType=" +
      selectedStatus +
      "&fromdate=" +
      fromdate +
      "&todate=" +
      todate +
      "&storeId=" +
      selectedStoreId +
      "&" +
      filter.getQueryString();

    return super.getResponse<any>(url);
  }

  getAccountDetails(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.accountingserviceODataUrl,
      "/accountmastertenent",
      filter,
      selector,
      skipDeleted,
    );
  }

  druggenericfetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.PharmacyServiceODataUrl,
      "/druggenerics",
      filter,
      selector,
      skipDeleted,
    );
  }

  fetchDrugOData(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.PharmacyServiceODataUrl,
      "/drugs",
      filter,
      selector,
      skipDeleted,
    );
  }

  AddDrugfromMedication(entity: string): Promise<void> {
    var url = this.environmentData.PharmacyServiceUrl + `/drug/`;
    return super.post<any>(url, entity);
  }

  create(entity: ItemAddDrugModel): Promise<any> {
    var url = this.environmentData.inventoryServiceUrl + `/item/`;
    return super.post<any>(url, entity);
  }

  RoaListFetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.PharmacyServiceODataUrl,
      "/routeofadministrations",
      filter,
      selector,
      skipDeleted,
    );
  }

  drugromFetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.PharmacyServiceODataUrl,
      "/drugforms",
      filter,
      selector,
      skipDeleted,
    );
  }

  fetchItemTypeMasterOData(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.InventoryServiceODataUrl,
      "/itemtypemaster",
      filter,
      selector,
      skipDeleted,
    );
  }

  getstoreName(facilityid: string): Promise<any> {
    var url =
      this.environmentData.inventoryServiceUrl +
      `/StoreMaster/GetStoreName?facilityId=${facilityid}`;
    return super.get<any>(url);
  }

  getAllItemName(): Promise<any> {
    var url = this.environmentData.inventoryServiceUrl + `/Item/GetItemName`;
    return super.get<any>(url);
  }

  getTransacsionName(facilityid: string): Promise<any> {
    var url =
      this.environmentData.inventoryServiceUrl +
      `/ItemStore/GetTransactionTypeName?facilityId=${facilityid}`;
    return super.get<any>(url);
  }

  Itemledgentdata(
    filter: Filter,
    fromDate: string,
    toDate: string,
    transationType: string,
    facilityId: string,
    storeid: string,
    itemid: string,
  ): Promise<any> {
    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&transationType=${transationType}&facilityId=${facilityId}&storeid=${storeid}&itemid=${itemid}`;
    const url = `${this.environmentData.inventoryServiceUrl}/Stockledger/GetItemLedgerDetails?${queryString}`;
    return super.getResponse<any>(url);
  }

  /** Stock min/max and current qty per item for a store (paged via filter). */
  getItemStock(
    filter: Filter,
    facilityId: string,
    storeId: string,
    itemId: string,
  ): Promise<HttpResponse<any>> {
    const fid = encodeURIComponent(facilityId || "");
    const sid = encodeURIComponent(storeId || "");
    const iid = itemId ? encodeURIComponent(itemId) : "";
    const url = `${this.environmentData.inventoryServiceUrl}/Stockledger/GetItemStock?facilityId=${fid}&storeId=${sid}&itemId=${iid}&${filter.getQueryString()}`;
    return super.getResponse<any>(url);
  }

  StockExpirReportdata(
    filter: Filter,
    fromDate: string,
    toDate: string,
    storeid: string,
    itemid: string,
  ): Promise<any> {
    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&storeid=${storeid}&itemid=${itemid}`;
    const url = `${this.environmentData.inventoryServiceUrl}/ItemClosingStockDetails/getStockExpiryReport?${queryString}`;
    return super.getResponse<any>(url);
  }

  PurchaseOrderReportdata(
    filter: Filter,
    fromDate: string,
    toDate: string,
    storeid: string,
    visittype: string,
    itemid: string,
    vendorid: string,
  ): Promise<any> {
    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&storeid=${storeid}&visittype=${visittype}&itemid=${itemid}&vendorid=${vendorid}`;
    const url = `${this.environmentData.inventoryServiceUrl}/PurchaseOrder/GetPurchaseOrderDetails?${queryString}`;
    return super.getResponse<any>(url);
  }

  GRNReportdata(
    filter: Filter,
    fromDate: string,
    toDate: string,
    storeid: string,
    visittype: string,
    itemid: string,
    vendorid: string,
  ): Promise<any> {
    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&storeid=${storeid}&visittype=${visittype}&itemid=${itemid}&vendorid=${vendorid}`;
    const url = `${this.environmentData.inventoryServiceUrl}/GoodsReceiptNote/GetAllGRNReport?${queryString}`;
    return super.getResponse<any>(url);
  }

  getItem(filter: string): Promise<HttpResponse<any>> {
    let url =
      this.environmentData.inventoryServiceUrl +
      `/item/getitemmasterinfolist?filter=` +
      filter;
    return super.getResponse<any>(url);
  }

  getItemByIds(filter: string, facilityId): Promise<any> {
    let url =
      this.environmentData.inventoryServiceUrl +
      `/item/getItemByIds/?facilityId=` +
      facilityId;
    return super.post<any>(url, filter.toString());
  }

  GRNReturnReportdata(
    filter: Filter,
    fromDate: string,
    toDate: string,
    storeid: string,
    visittype: string,
    itemid: string,
    vendorid: string,
  ): Promise<any> {
    const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&storeid=${storeid}&visittype=${visittype}&itemid=${itemid}&vendorid=${vendorid}`;
    const url = `${this.environmentData.inventoryServiceUrl}/PurchaseReturn/GetPurchaseReturnDetails?${queryString}`;
    return super.getResponse<any>(url);
  }

  // StockTransferReportdata(
  //   filter: Filter,
  //   facilityId: string,
  //   sourceStore: string,
  //   transitStoreId: string,
  //   destinationStore: string,
  //   fromDate: string,
  //   toDate: string,
  // ): Promise<any> {

  //   const queryString = `${filter.getQueryString()}&facilityId=${facilityId}&sourceStore=${sourceStore}&transitStoreId=${transitStoreId}&destinationStore=${destinationStore}&fromDate=${fromDate}&toDate=${toDate}`;
  //   const url = `${this.environmentData.inventoryServiceUrl}/StockTransfer/getStockTransferReport?${queryString}`;
  //   return super.getResponse<any>(url);
  // }

  StockTransferReportdata(
    filter: Filter,
    facilityId: string,
    sourceStore: string,
    transitStoreId: string,
    destinationStore: string,
    fromDate: string,
    toDate: string,
    visittype: string,
  ): Promise<any> {
    const queryParams = new URLSearchParams(filter.getQueryString());

    queryParams.append("facilityId", facilityId);
    queryParams.append("transitStoreId", transitStoreId);
    queryParams.append("fromDate", fromDate);
    queryParams.append("toDate", toDate);
    queryParams.append("visittype", visittype);

    if (sourceStore !== null && sourceStore !== undefined) {
      queryParams.append("sourceStore", sourceStore);
    }

    if (destinationStore !== null && destinationStore !== undefined) {
      queryParams.append("destinationStore", destinationStore);
    }

    const url = `${this.environmentData.inventoryServiceUrl}/StockTransfer/getStockTransferReport?${queryParams.toString()}`;

    return super.getResponse<any>(url);
  }

  ItemStockExpiryData(
    filter: Filter,
    storeid: string,
    facilitId: string | null,
    itemid: string | null,
    visittype: string,
  ): Promise<any> {
    const queryParams = new URLSearchParams(filter.getQueryString());

    queryParams.append("storeid", storeid);
    queryParams.append("visittype", visittype);

    if (facilitId !== null || facilitId !== undefined) {
      queryParams.append("facilityId", facilitId);
    }
    if (itemid !== null || itemid !== undefined) {
      queryParams.append("itemid", itemid);
    }
    // const queryString = `${filter.getQueryString()}&storeid=${storeid}&facilitId=${facilitId}&itemid=${itemid}`;
    const url = `${this.environmentData.inventoryServiceUrl}/ItemClosingStockDetails/ItemStockExpiry?${queryParams.toString()}`;
    return super.getResponse<any>(url);
  }

  DispenceReportdata(
    filter: Filter,
    facilityId: string,
    storeid: string,
    reporttype: string,
    transactiontype: string,
    deposittype: string | null,
    departmentid: string | null,
    fromDate: string,
    toDate: string,
  ): Promise<any> {
    const queryParams = new URLSearchParams(filter.getQueryString());

    queryParams.append("facilityId", facilityId);
    queryParams.append("storeid", storeid);
    queryParams.append("reporttype", reporttype);
    // queryParams.append("transactiontype", transactiontype);

    // Only append deposittype if it's not null
    if (deposittype !== null && deposittype !== undefined) {
      queryParams.append("deposittype", deposittype);
    }

    if (transactiontype !== null && transactiontype !== undefined) {
      queryParams.append("transactiontype", transactiontype);
    }

    if (departmentid !== null && departmentid !== undefined) {
      queryParams.append("departmentid", departmentid);
    }

    queryParams.append("fromDate", fromDate);
    queryParams.append("toDate", toDate);

    const url = `${this.environmentData.PharmacyServiceUrl}/Requisitionentry/getDispenceReportDetails?${queryParams.toString()}`;
    return super.getResponse<any>(url);
  }

  getDrugForm(id: string): Promise<any> {
    let url = `${this.environmentData.PharmacyServiceUrl}/drugforms/${id}`;
    return super.get<any>(url);
  }

  getROAById(id: string): Promise<any> {
    let url = `${this.environmentData.PharmacyServiceUrl}/routeofadministration/${id}`;
    return super.get<any>(url);
  }

  updateDrug(entity: string, id): Promise<void> {
    var path = `${this.environmentData.PharmacyServiceUrl}/drug/${id}`;
    return this.put(path, entity);
  }

  getLatestPurchaseRate(itemid: string): Promise<any> {
    let url = `${this.environmentData.inventoryServiceUrl}/PurchaseOrder/GetLatestPurchaseRate?itemid=${itemid}`;
    return super.getResponse<any>(url);
  }

  getApplicationConfigurationList(
    filter: string,
    selector: string,
    skipDeleted = true,
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/generalapplicationconfigurations",
      filter,
      selector,
      skipDeleted,
    );
  }

  getTimeZoneData(id: string): Promise<any> {
    var url = this.environmentData.commonServiceUrl + `/TimeZones/${id}`;
    return super.get<any>(url);
  }

  getRoundOffValue(facilityid: string): Promise<any> {
    var url =
      this.environmentData.commonServiceUrl +
      `/roundofsettom/getreportdatabyfacility?facilityId=` +
      facilityid;
    return super.get<any>(url);
  }

  getOpeningStockNo(term) {
    return super.fetch_Odata(
      this.environmentData.InventoryServiceODataUrl,
      "/openingstocks",
      "contains(tolower((Code)),tolower('" + term + "'))",
      "* &$orderby=code desc",
      false,
    );
  }

  getbyPatientIds(patientIds: any): Promise<any[]> {
    let url =
      this.environmentData.PharmacyServiceUrl +
      "/WalkinPatientDetails/getbyPatientIds";
    return super.post<any>(url, patientIds);
  }

  getLastPurchaseReceipts(itemId: string, count: number = 20): Promise<any> {
    let url = `${this.environmentData.inventoryServiceUrl}/PurchaseOrder/GetPurchaseRateList?itemId=${itemId}&count=${count}`;
    return super.getResponse<any>(url);
  }

  getpurchaseRegisterReport(
    filter: Filter,
    fromDate: string = '',
    toDate: string = '',
    supplierId: string = '',
    itemId: string = '',
    voucherNo: string = ''
  ): Promise<HttpResponse<any>> {
    let url = `${this.environmentData.inventoryServiceUrl}/goodsreceiptnote/purchaseRegisterReport?${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&supplierId=${supplierId}&itemId=${itemId}&voucherNo=${voucherNo}`;
    return super.getResponse<any>(url);
  }

  getSaleRegisterReport(
    filter: Filter,
    fromDate: string = '',
    toDate: string = '',
    storeId: string = '',
    billNo: string = '',
    itemId: string = ''
  ): Promise<HttpResponse<any>> {
    let url = `${this.environmentData.PharmacyServiceUrl}/SaleRegisterReport/saleRegisterReport?${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&storeId=${storeId}&billNo=${billNo}&itemId=${itemId}`;
    return super.getResponse<any>(url);
  }

  getSalesDetailReport(
    filter: Filter,
    facilityId: string,
    storeId: string,
    fromDate: string | null = null,
    toDate: string | null = null,
    itemId: string | null = null,
    batchNo: string | null = null,
    expiryDate: string | null = null,
    userId: string | null = null,
    type: string | null = null
  ): Promise<HttpResponse<any>> {
    const queryParams = new URLSearchParams();

    // Send filter as JSON string
    queryParams.append("filter", JSON.stringify({
      page: filter.page || 1,
      perPage: filter.perPage || 10,
      orderBy: filter.orderBy || "createdAt",
      direction: filter.direction || "asc"
    }));

    queryParams.append("facilityId", facilityId);
    queryParams.append("storeId", storeId);

    if (fromDate) queryParams.append("fromDate", new Date(fromDate).toISOString());
    if (toDate) queryParams.append("toDate", new Date(toDate).toISOString());
    if (itemId) queryParams.append("itemId", itemId);
    if (batchNo) queryParams.append("batchNo", batchNo);
    if (expiryDate) queryParams.append("expiryDate", new Date(expiryDate).toISOString());
    if (userId) queryParams.append("userId", userId);
    if (type) queryParams.append("type", type);

    const url = `${this.environmentData.inventoryServiceUrl}/Item/salesdetail?${queryParams.toString()}`;
    return super.getResponse<any>(url);
  }

  getSummaryReport(
    filter: Filter,
    facilityId: string,
    storeId: string,
    fromDate: string | null = null,
    toDate: string | null = null,
    itemId: string | null = null,
    batchNo: string | null = null,
    expiryDate: string | null = null,
    userId: string | null = null
  ): Promise<HttpResponse<any>> {
    const queryParams = new URLSearchParams();

    // Send filter as JSON string
    queryParams.append("filter", JSON.stringify({
      page: filter.page || 1,
      perPage: filter.perPage || 10,
      orderBy: filter.orderBy || "createdAt",
      direction: filter.direction || "asc"
    }));

    queryParams.append("facilityId", facilityId);
    queryParams.append("storeId", storeId);

    if (fromDate) queryParams.append("fromDate", new Date(fromDate).toISOString());
    if (toDate) queryParams.append("toDate", new Date(toDate).toISOString());
    if (itemId) queryParams.append("itemId", itemId);
    if (batchNo) queryParams.append("batchNo", batchNo);
    if (expiryDate) queryParams.append("expiryDate", new Date(expiryDate).toISOString());
    if (userId) queryParams.append("userId", userId);

    const url = `${this.environmentData.inventoryServiceUrl}/Item/summary?${queryParams.toString()}`;
    return super.getResponse<any>(url);
  }
}

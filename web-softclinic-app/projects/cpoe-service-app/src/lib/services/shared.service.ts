import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { ServiceModel } from "common-service-app";
import { EnvironmentService, PublicRestService } from "pck-api";
import {
  CommonDropdownModel,
  CustomFilterModel,
  Filter,
  OrdermasterModel,
  ResourceTranslationService,
  VisitEntryModel,
} from "pck-general-components";
import { BehaviorSubject, from, Observable, of, Subject } from "rxjs";

import { AppointmentdetailModel } from "../models/appointmentdetail-model";
import { DefaultTemplateModel } from "../models/Default-tamplate-model";
import { DiagnosisdetailModel } from "../models/diagnosisdetail-model";
import { PatientAllergyModel } from "../models/patient-allergy-model";
import { ProblemdetailModel } from "../models/problemdetail-model";
import { ResourceCalendar } from "../models/resource-calendar";
import { ServiceMasterModel } from "../models/service-master-model";
import { SoapNotesHistroyModel } from "../models/soap-notes-histroy-model";
import { SoapNoteChiefComplaintsModel } from "../models/soapnotechiefcomplaints-model";
import { AddMediacationsModel } from "./../models/add-mediacations-model";
import { RadiologyRequisitionModel } from "../models/soapnotestamplate-model";
import { LabReportDetailsModel } from "../models/lab-report-details-model";

@Injectable()
export class SharedService extends PublicRestService {
  combinationDrug: boolean = false;
  aiSugessionAllData: any;
  sendData = new BehaviorSubject(null);

  // In-memory cache of the dashboard appointment-list filter selections.
  // Preserves user choices across in-session navigation; wiped on page refresh since it lives in memory.
  appointmentListFilterCache: {
    facilityId?: string;
    departmentId?: string;
    clinicId?: string;
    doctorId?: string;
    selectedDoctorId?: string;
    appointmentStatus?: any;
    fromdate?: Date;
    todate?: Date;
  } | null = null;

  // In-memory cache of Dashboard2's own filter selections (Hospital/Department/Clinic/
  // Primary Doctor/From/To). Separate from appointmentListFilterCache because Dashboard2
  // uses primaryConsultant (not doctorId) and stores dates as display strings.
  // Preserves user choices across every in-session exit from /dashboard — 3-dot menu
  // to Billing / Edit / Reschedule / Consultation / File Manager / Register / etc.
  // Cleared on page refresh (in-memory only).
  dashboard2FilterCache: {
    facilityId?: string;
    departmentId?: string;
    clinicId?: string;
    primaryConsultant?: string;
    selectedDoctorId?: string;
    appointmentStatus?: any;
    fromdate?: string;
    todate?: string;
  } | null = null;

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService,
    public translationService: ResourceTranslationService
  ) {
    super(http);
  }

  orderDetailSave = new Subject();

  templateOrderClose = new Subject();

  selectTemplateOrder = new Subject();

  patienConsultationSoapNoteModel = new BehaviorSubject(null);

  getTerminologylist(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/terminologycodificationsmasters",
      filter,
      selector,
      skipDeleted
    );
  }
  getTerminologycode(id: string): Promise<any> {
    let url =
      this.environmentData.commonServiceODataUrl +
      `/terminologycodificationsmasters?$Filter=id eq ` +
      id +
      `&select=code`;
    return super.get<any>(url);
  }

  getPatientregistration(id: string): Promise<any> {
    let url =
      this.environmentData.patientServiceUrl + `/PatientRegistration/${id}`;
    return super.get<any>(url);
  }

  fetch_Enum_From_HrService(enumType: string): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  fetch_Enum_From_CPOEService(enumType: string): Promise<any> {
    var url =
      this.environmentData.cpoeServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  fetch_Enum_From_EmpService(enumType: string): Promise<any> {
    var url =
      this.environmentData.Hrserviceurl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  getReportGroups(filter: Filter): Promise<HttpResponse<any>> {
    let url =
      this.environmentData.commonServiceUrl +
      `/ReportMaster?` +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }

  getByIdReportGroups(
    filter: Filter,
    reportType: string = "",
    moduleName: string,
    facilityId: string
  ): Promise<any> {
    let url =
      this.environmentData.commonServiceUrl +
      `/ReportMaster?reportType=` +
      reportType +
      `&moduleName=` +
      moduleName +
      `&facilityId=` +
      facilityId +
      `&` +
      filter.getQueryString();
    return super.get<any>(url);
  }

  getServicesList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/services",
      filter,
      selector,
      skipDeleted
    );
  }

  getServicesMasterList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/services",
      filter,
      selector,
      skipDeleted
    );
  }

  getReferredByList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.HrserviceODataUrl,
      "/employeemasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getCountryList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/countries",
      filter,
      selector,
      skipDeleted
    );
  }

  getStateList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/states",
      filter,
      selector,
      skipDeleted
    );
  }

  getStatetViseCityList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/cities",
      filter,
      selector,
      skipDeleted
    );
  }

  getPatientListDistinct(patientIds: string[]): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getencpatientlistbyids?filter=" +
      patientIds.toString();
    return super.get<any>(url);
  }

  getPatientListDist(patientIds: string[]): Promise<void> {
    var url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getbulkpatientListData/";
    return super.post<any>(url, patientIds.toString());
  }

  //     var url = this.environmentData.patientServiceUrl + `/PatientRegistration/getpatientreg/?name=` + term;
  //     return from(super.get<any>(url));
  // }
  getPatientList(term: string): Observable<any> {
    if (term === "") {
      return of([]);
    }
    var url =
      this.environmentData.patientServiceUrl +
      `/PatientRegistration/getpatientreg?name=` +
      term +
      ``;
    return from(super.get<any>(url));
  }

  getPatientListWithUnregistered(term: string): Observable<any> {
    if (term === "") {
      return of([]);
    }

    const registeredUrl = this.environmentData.patientServiceUrl +
      `/PatientRegistration/getpatientreg?name=` + term;
    const unregisteredUrl = this.environmentData.cpoeServiceUrl +
      `/PatientRegistration/getpatientreg?name=` + term;

    return from(Promise.all([
      super.get<any>(registeredUrl).catch(() => []),
      super.get<any>(unregisteredUrl).catch(() => [])
    ]).then(([registered, unregistered]) => {
      console.log('Registered patients from patient service:', registered);
      console.log('Unregistered patients from CPOE service:', unregistered);

      // Mark unregistered patients
      if (unregistered && Array.isArray(unregistered)) {
        unregistered.forEach(patient => {
          patient.isUnregistered = true;
          patient.displayName = patient.displayName + ' (CPOE)';
        });
      }

      // Combine both arrays
      const combinedPatients = [...(registered || []), ...(unregistered || [])];
      return combinedPatients;
    }));
  }

  getPacentList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.patientServiceODataUrl,
      "/patientregistrations",
      filter,
      selector,
      skipDeleted
    );
  }

  getFacilityList(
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
  getDepartmentList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/departments",
      filter,
      selector,
      skipDeleted
    );
  }
  getClinicList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted
    );
  }

  getAllClinic(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted,
      expand
    );
  }

  getClinicRC(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.cpoeServiceODataUrl,
      "/resourcecalendars",
      filter,
      selector,
      skipDeleted
    );
  }

  getConsultantList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.HrserviceODataUrl,
      "/employeemasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getAllLocationWithOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted
    );
  }

  getSuperParentLocation(parentName: string, selectedId: string): Promise<any> {
    let url =
      this.environmentData.commonServiceUrl +
      `/locations/getsuperparent?parentName=` +
      parentName +
      `&selectedId=` +
      selectedId;
    return super.get<any>(url);
  }

  getLocationById(id: string): Promise<any> {
    let url = this.environmentData.commonServiceUrl + `/locations/${id}`;
    return super.get<any>(url);
  }

  getTerminologyNamespce(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/terminologycodificationsmasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getSampleCollectionList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted
    );
  }

  getStoreList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted
    );
  }

  getAllStore(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.InventoryServiceODataUrl,
      "/storemasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getLaboratoryList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted
    );
  }

  getDurationUOMList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/uommasters",
      filter,
      selector,
      skipDeleted
    );
  }
  getUOMList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/uommasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getPreparationTimeUOMList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/uommasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getROSList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/rosmasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getRouteOfAdministratorList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.PharmacyServiceODataUrl,
      "/routeofadministrations",
      filter,
      selector,
      skipDeleted
    );
  }
  getDrugGenericList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.PharmacyServiceODataUrl,
      "/druggenerics",
      filter,
      selector,
      skipDeleted
    );
  }
  getDrugFormList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.PharmacyServiceODataUrl,
      "/drugforms",
      filter,
      selector,
      skipDeleted
    );
  }

  getInvestigationList(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
    topRecord?: any
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.labserviceODataUrl,
      "/investigations",
      filter,
      selector,
      skipDeleted,
      expand,
      topRecord
    );
  }

  fetchOdatainvestigationtenants(filter: string, selector: string, skipDeleted = true, expand): Promise<any> {
    return super.fetch_Odata(this.environmentData.labserviceODataUrl, "/investigationtenants", filter, selector, skipDeleted, expand);
  }


  getInvestigationResultList(
    investigationIds: string[],
    requisitionEntryId: string
  ): Promise<any> {
    var url =
      this.environmentData.labserviceUrl +
      `/resultentry/getinvestigationresultlist?filter=` +
      investigationIds.toString() +
      `&requisitionEntryId=` +
      requisitionEntryId;
    return super.get<any>(url);
  }

  getDrugList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.InventoryServiceODataUrl,
      "/items",
      filter,
      selector,
      skipDeleted
    );
  }

  getTenantMaster(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.InventoryServiceODataUrl,
      "/itemtenantmaster",
      filter,
      selector,
      skipDeleted,
      expand
    );
  }

  getItemTenant(filter: string, storeId: string = '', facilityId: string = ''): Promise<any> {
    let url =
      this.environmentData.inventoryServiceUrl +
      `/item/itmefilter?filter=` +
      filter +
      `&storeId=` + storeId +
      `&facilityId=` + facilityId;
    return super.get<any>(url);
  }

  /** Same as pharmacy POS: inventory items with stock, optionally narrowed by pharmacy generic match (itemIds). */
  getStockSearch(term: string, itemIdsCsv?: string): Promise<any> {
    const encoded =
      term == null || term === ""
        ? ""
        : encodeURIComponent(term);
    let url =
      this.environmentData.inventoryServiceUrl +
      `/itemclosingstockdetails/basicinfo?name=` +
      encoded;
    if (itemIdsCsv != null && itemIdsCsv !== "") {
      url += "&itemIds=" + encodeURIComponent(itemIdsCsv);
    }
    return super.get<any>(url);
  }

  // getTenantMaster(): Promise<any> {
  //     let url = this.environmentData.InventoryServiceODataUrl + `/itemtenantmaster`;
  //     return super.get<any>(url);
  // }

  getDrugMasterFilterList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.PharmacyServiceODataUrl,
      "/drugs",
      filter,
      selector,
      skipDeleted
    );
  }

  getConsumableFilterList(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
    topRecord?: any
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.InventoryServiceODataUrl,
      "/items",
      filter,
      selector,
      skipDeleted,
      expand,
      topRecord
    );
  }

  geConsultingDoctorLists(): Promise<any> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=DOCTOR`;
    return super.get<any>(url);
  }

  geConsultingDoctorList(): Promise<any> {
    return new Promise((resolve) => {
      let response = localStorage.getItem(
        this.translationService.translate("LocalStorageConstant.AllDoctors")
      );
      if (response && response != null) {
        resolve(JSON.parse(response));
      } else {
        this.geConsultingDoctorLists().then((response) => {
          localStorage.setItem(
            this.translationService.translate(
              "LocalStorageConstant.AllDoctors"
            ),
            JSON.stringify(response)
          );
          resolve(response);
        });
      }
    });
  }

  getapplicableVisitTypeList(): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      `/registrationtype/applicableVisitType`;
    return super.get<any>(url);
  }

  getlaboretoryPriceFromService(serviceId: string): Promise<any> {
    let url =
      this.environmentData.commonServiceUrl +
      `/services/getbycode?serviceId=` +
      serviceId;
    return super.get<any>(url);
  }
  getMedicationPriceFromInventory(
    id: string,
    facilityId: string
  ): Promise<any> {
    let url =
      this.environmentData.inventoryServiceUrl +
      `/Item/getbyid?id=` +
      id +
      `&facilityId=` +
      facilityId;
    return super.get<any>(url);
  }

  getDrug(id: string): Promise<any> {
    let url =
      this.environmentData.PharmacyServiceUrl +
      `/drug/findbyinventoryid?id=` +
      id;
    return super.get<any>(url);
  }
  getspecialitylist(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/employeespecialities",
      filter,
      selector,
      skipDeleted
    );
  }

  getFacility(id: string): Promise<any> {
    let url = this.environmentData.commonServiceUrl + `/facilitys/${id}`;
    return super.get<any>(url);
  }
  getServicelist(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
    topRecord?: any
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/services",
      filter,
      selector,
      skipDeleted,
      expand,
      topRecord
    );
  }
  fetchOdataservicetypemasters(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/servicetypemasters",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataPatientTypes(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.patientServiceODataUrl,
      "/patienttypes",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataPatientType(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return new Promise((resolve) => {
      let response = localStorage.getItem(
        this.translationService.translate(
          "LocalStorageConstant.PatientTypeList"
        )
      );
      if (response && response != null) {
        resolve(JSON.parse(response));
      } else {
        this.fetchOdataPatientTypes(filter, selector, skipDeleted).then(
          (response) => {
            localStorage.setItem(
              this.translationService.translate(
                "LocalStorageConstant.PatientTypeList"
              ),
              JSON.stringify(response)
            );
            resolve(response);
          }
        );
      }
    });
  }
  fetch_Enum_From_PatientService(enumType: string): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }
  fetchOdataEmployeeSpeciality(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/employeespecialities",
      filter,
      selector,
      skipDeleted
    );
  }
  fetchOdataParameterNames(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/vitalsignparameters",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataParameterName(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return new Promise((resolve) => {
      let response = localStorage.getItem(
        this.translationService.translate(
          "LocalStorageConstant.VitalSignParameter"
        )
      );
      if (response && response != null) {
        resolve(JSON.parse(response));
      } else {
        this.fetchOdataParameterNames(
          "",
          "id,name,displayName,parameterType,unitofMeasurement",
          skipDeleted
        ).then((response) => {
          localStorage.setItem(
            this.translationService.translate(
              "LocalStorageConstant.VitalSignParameter"
            ),
            JSON.stringify(response)
          );
          resolve(response);
        });
      }
    });
  }

  fetchOdataChartSection(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/vitalsignchartsections",
      filter,
      selector,
      skipDeleted
    );
  }
  fetctOdataspecialityDatas(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/employeespecialities",
      filter,
      selector,
      skipDeleted
    );
  }

  fetctOdataspecialityData(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return new Promise((resolve) => {
      let response = localStorage.getItem(
        this.translationService.translate(
          "LocalStorageConstant.EmployeeSpeciality"
        )
      );
      if (response && response != null) {
        resolve(JSON.parse(response));
      } else {
        this.fetctOdataspecialityDatas("", "", skipDeleted).then((response) => {
          localStorage.setItem(
            this.translationService.translate(
              "LocalStorageConstant.EmployeeSpeciality"
            ),
            JSON.stringify(response)
          );
          resolve(response);
        });
      }
    });
  }

  getprefix(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.patientServiceODataUrl,
      "/patientprefixs",
      filter,
      selector,
      skipDeleted
    );
  }

  getfacilitylists(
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

  getfacilitylist(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return new Promise((resolve) => {
      let response = localStorage.getItem(
        this.translationService.translate("LocalStorageConstant.FacilityMaster")
      );
      if (response && response != null) {
        resolve(JSON.parse(response));
      } else {
        this.getfacilitylists(
          "",
          "id,name,displayName,locationId",
          skipDeleted
        ).then((response) => {
          localStorage.setItem(
            this.translationService.translate(
              "LocalStorageConstant.FacilityMaster"
            ),
            JSON.stringify(response)
          );
          resolve(response);
        });
      }
    });
  }
  search(term: string): Observable<CommonDropdownModel[]> {
    if (term === "") {
      return of([]);
    }
    var url =
      this.environmentData.patientServiceUrl +
      `/PatientRegistration/getencpatientlist/?filter=` +
      term;
    return from(super.get<CommonDropdownModel[]>(url));
  }

  searchInvestigation(
    term: string,
    responseField: string = "",
    fieldName: string = "",
    fieldValue: string = ""
  ): Observable<CommonDropdownModel[]> {
    if (term === "") {
      return of([]);
    }

    var filterModel = new CustomFilterModel(responseField, false);
    filterModel.addItem(fieldName, fieldValue);
    filterModel.addItem("name", term);

    let url =
      this.environmentData.labserviceUrl +
      `/Investigation/basicinfo?filter=` +
      JSON.stringify(filterModel);
    return from(super.get<CommonDropdownModel[]>(url));
  }

  searchInvestigationData(term: string): Observable<CommonDropdownModel[]> {
    if (term === "") {
      return of([]);
    }

    let url =
      this.environmentData.labserviceUrl +
      `/Investigation/getotherordersearch?filter=` +
      term;
    return from(super.get<LabReportDetailsModel[]>(url));
  }

  fetchOdatacategoryData(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/employeecategories",
      filter,
      selector,
      skipDeleted
    );
  }
  getdoctorlist(): Promise<any> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=DOCTOR`;
    return super.get<any>(url);
  }

  getfilemanagers(
    filter: Filter,
    patientId: string
  ): Promise<HttpResponse<any>> {
    var url =
      this.environmentData.patientServiceUrl +
      `/filemanager?patientId=` +
      patientId +
      `&` +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }

  getNurseList(): Promise<any> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=NURSE`;
    return super.get<any>(url);
  }

  getAllergiesPatientIdVisitNumber(
    filter: Filter,
    id: string,
    appointmentId?: string,
    status?: string
  ): Promise<HttpResponse<PatientAllergyModel[]>> {
    var blankResponse: any = [];
    if (id != "00000000-0000-0000-0000-000000000000" && id != undefined) {
      let url =
        this.environmentData.cpoeServiceUrl +
        `/patientallergymaster/getbypatientIvisitNumber?id=` +
        id +
        `&appointmentId=` +
        appointmentId +
        `&status=` +
        status +
        `&` +
        filter.getQueryString();
      return super.getResponse<PatientAllergyModel[]>(url);
    } else {
      return blankResponse;
    }
  }

  getcheckoldAllergiesPatientIdVisitNumber(
    filter: Filter,
    id: string,
    appointmentId?: string,
    status?: string
  ): Promise<HttpResponse<PatientAllergyModel[]>> {
    var blankResponse: any = [];
    if (id != "00000000-0000-0000-0000-000000000000" && id != undefined) {
      let url =
        this.environmentData.cpoeServiceUrl +
        `/patientallergymaster/getOldAllergyData?id=` +
        id +
        `&appointmentId=` +
        appointmentId +
        `&status=` +
        status +
        `&` +
        filter.getQueryString();
      return super.getResponse<PatientAllergyModel[]>(url);
    } else {
      return blankResponse;
    }
  }

  getOrderByPatientIdVisitNumber(
    id: string,
    appointmentId: string
  ): Promise<OrdermasterModel[]> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/ordermaster/getbypatientIvisitNumber?id=` +
      id +
      `&appointmentId=` +
      appointmentId;
    return super.get<any>(url);
  }

  getOrderByPatientIdVisitNumberMultiOrders(
    id: string,
    appointmentId: string
  ): Promise<OrdermasterModel[]> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/ordermaster/getByPatientIdVisitNumberMultiOrder?id=` +
      id +
      `&appointmentId=` +
      appointmentId;
    return super.get<any>(url);
  }

  getOrderByPatientIdVisitNumberMultiOrder(
    id: string,
    appointmentId: string,
    patConsultSeqId: string = "00000000-0000-0000-0000-000000000000"
  ): Promise<OrdermasterModel[]> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/ordermaster/getByPatientIdVisitNumberMultiOrder?id=` +
      id +
      `&appointmentId=` +
      appointmentId +
      `&patConsultSeqId=` +
      patConsultSeqId;
    return super.get<any>(url);
  }

  getDataByPatientId(
    pId: string,
    appointmentId: string,
    vitalSignChartId?: string,
    startDate?: string,
    endDate?: string
  ): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/patientvitalsignrecordingandreviewing/getbypatientid?pId=` +
      pId +
      `&appointmentId=` +
      appointmentId +
      `&vitalSignChartId=` +
      vitalSignChartId +
      `&startDate=` +
      startDate +
      `&endDate=` +
      endDate;
    return super.get<any>(url);
  }

  getByPatientConsultationSeqid(
    pId: string,
    appointmentId: string,
    patientConsultationSeqId: string,
    vitalSignChartId?: string,
    startDate?: string,
    endDate?: string
  ): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/patientvitalsignrecordingandreviewing/getbypatientconsultationseqid?pId=` +
      pId +
      `&appointmentId=` +
      appointmentId +
      `&patientConsultationSeqId=` +
      patientConsultationSeqId +
      `&vitalSignChartId=` +
      vitalSignChartId +
      `&startDate=` +
      startDate +
      `&endDate=` +
      endDate;
    return super.get<any>(url);
  }

  getNotesTemplateData(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/soapnotestamplate",
      filter,
      selector,
      skipDeleted
    );
  }
  getdiagnosiPatientIdVisitNumber(
    filter: Filter,
    id: string,
    appointmentId?: string,
    status?: string
  ): Promise<HttpResponse<DiagnosisdetailModel[]>> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/diagnosisdetailrecording/getbypatientIvisitNumber?id=` +
      id +
      `&appointmentId=` +
      appointmentId +
      `&status=` +
      status +
      `&` +
      filter.getQueryString();
    return super.getResponse<DiagnosisdetailModel[]>(url);
  }
  getFacilityBaseService(
    facilityid: string,
    serviceMasterType: string,
    serviceType: string
  ): Promise<any> {
    if (facilityid) {
      let url =
        this.environmentData.commonServiceUrl +
        `/services/serviceList?facilityid=` +
        facilityid +
        `&serviceMasterType=` +
        serviceMasterType +
        `&serviceType=` +
        serviceType;
      return super.get<any>(url);
    }
  }

  getReferralss(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/referrals",
      filter,
      selector,
      skipDeleted
    );
  }
  GetDepartmentList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/departments",
      filter,
      selector,
      skipDeleted
    );
  }
  getEmployee(id: string): Promise<any> {
    let url = this.environmentData.Hrserviceurl + `/employeemasters/${id}`;
    return super.get<any>(url);
  }
  fetchOdataDesignations(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.HrserviceODataUrl,
      "/employeedesignations",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataDesignation(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return new Promise((resolve) => {
      let response = localStorage.getItem(
        this.translationService.translate(
          "LocalStorageConstant.EmployeeDesignations"
        )
      );
      if (response && response != null) {
        resolve(JSON.parse(response));
      } else {
        this.fetchOdataDesignations(filter, selector, skipDeleted).then(
          (response) => {
            localStorage.setItem(
              this.translationService.translate(
                "LocalStorageConstant.EmployeeDesignations"
              ),
              JSON.stringify(response)
            );
            resolve(response);
          }
        );
      }
    });
  }
  updateEmpImage(entity: any, id: string): Promise<void> {
    let url = this.environmentData.Hrserviceurl + `/employeemasters/${id}`;
    return this.put(url, entity);
  }
  getProblemPatientIdVisitNumber(
    filter: Filter,
    id: string,
    appointmentId: string,
    status?: string
  ): Promise<HttpResponse<ProblemdetailModel>> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/problemdetailrecording/getbypatientIvisitNumber?id=` +
      id +
      `&appointmentId=` +
      appointmentId +
      `&status=` +
      status +
      `&` +
      filter.getQueryString();
    return super.getResponse<ProblemdetailModel>(url);
  }

  getAppointment(id: string): Promise<AppointmentdetailModel> {
    let url = this.environmentData.cpoeServiceUrl + `/appointmentdetail/${id}`;
    return super.get<AppointmentdetailModel>(url);
  }

  updateAppointmentDetail(entity: AppointmentdetailModel): Promise<void> {
    let url =
      this.environmentData.cpoeServiceUrl + `/appointmentdetail/${entity.id}`;
    return this.put(url, entity);
  }

  getVisitData(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/visitentries",
      filter,
      selector,
      skipDeleted
    );
  }

  geaccoutingList(type: string): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=` +
      type;
    return super.get<CommonDropdownModel[]>(url);
  }

  getinvestigation(id: string): Promise<any> {
    let url = this.environmentData.labserviceUrl + `/investigation/${id}`;
    return super.get<any>(url);
  }

  getInvestigationTypeList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any[]> {
    return super.fetch_Odata(
      this.environmentData.labserviceODataUrl,
      "/investigationresulttypevalues",
      filter,
      selector,
      skipDeleted
    );
  }

  getSignForwardDetails(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/signandforwarddetails",
      filter,
      selector,
      skipDeleted
    );
  }
  getPatientDetails(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/patientconsultationsoapnotes",
      filter,
      selector,
      skipDeleted
    );
  }

  getUserByEmployeeId(employeeId: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/users/getbyemployeeid?employeeId=` +
      employeeId;
    return super.get<any>(url);
  }
  getAllPatientListDistinct(patientIds: string[]): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getencpatientlistbyids?filter=" +
      patientIds.toString();
    return super.get<any>(url);
  }
  getDurgChildRouteOfAdministratorList(drugId: string): Promise<any> {
    var url =
      this.environmentData.PharmacyServiceUrl +
      "/Drug/getDrugChildRouteofAdministration?id=" +
      drugId;
    return super.get<any>(url);
  }

  getAppointmentListByPatientID(id: string): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/appointmentdetail/getbypatient?id=` +
      id;
    return super.GET<any>(url);
  }

  fetch_Enum_Item(enumType: string): Promise<any> {
    var url =
      this.environmentData.inventoryServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }
  drugGenericNameFetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.PharmacyServiceODataUrl,
      "/druggenerics",
      filter,
      selector,
      skipDeleted
    );
  }
  drugromFetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.PharmacyServiceODataUrl,
      "/drugforms",
      filter,
      selector,
      skipDeleted
    );
  }

  uomFetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/uommasters",
      filter,
      selector,
      skipDeleted
    );
  }

  trackFetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/uommasters",
      filter,
      selector,
      skipDeleted
    );
  }

  RoaListFetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.PharmacyServiceODataUrl,
      "/routeofadministrations",
      filter,
      selector,
      skipDeleted
    );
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

  create(entity: AddMediacationsModel): Promise<any> {
    var url = this.environmentData.inventoryServiceUrl + `/item/`;
    return super.post<any>(url, entity);
  }

  AddDrugfromMedication(entity: string): Promise<void> {
    var url = this.environmentData.PharmacyServiceUrl + `/drug/`;
    return super.post<any>(url, entity);
  }

  getBaseUOMList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/uommasters",
      filter,
      selector,
      skipDeleted
    );
  }

  invoicemastersfetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.accountingserviceODataUrl,
      "/invoicemasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getResourceCalenderList(
    filter: Filter,
    selectedId: string = "",
    selectedCalendarId: string = "",
    selectedFacilityId: string = "",
    selectedDepartmentId: string = "",
    selectedDoctorId: string = ""
  ): Promise<HttpResponse<ResourceCalendar>> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/ResourceCalendar?selectedId=` +
      selectedId +
      `&selectedCalendarId=` +
      selectedCalendarId +
      `&selectedFacilityId=` +
      selectedFacilityId +
      `&selectedDepartmentId=` +
      selectedDepartmentId +
      `&selectedDoctorId=` +
      selectedDoctorId +
      `&` +
      filter.getQueryString();
    return super.getResponse<ResourceCalendar>(url);
  }
  getSlotType(): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl + `/appointmentslottypes/getslottype`;
    return super.get<any>(url);
  }

  getAppointmentListDate(
    fromDate: string,
    toDate: string = "",
    patientId: string = "",
    facilityId: string = "",
    clinicId: string = "",
    doctorId: string = "",
    serviceId: string = ""
  ): Promise<any> {
    if (fromDate === "") {
      return null;
    }
    var filterModel = new CustomFilterModel("", false);
    filterModel.addItem("fromdate", new Date(fromDate).toDateString());
    filterModel.addItem("todate", new Date(toDate).toDateString());
    if (patientId != "") filterModel.addItem("patientid", patientId);
    if (facilityId != "") filterModel.addItem("facilityid", facilityId);
    if (clinicId != "") filterModel.addItem("clinicid", clinicId);
    if (doctorId != "") filterModel.addItem("doctorid", doctorId);
    if (serviceId != "") filterModel.addItem("serviceid", serviceId);

    let url =
      this.environmentData.cpoeServiceUrl +
      `/appointmentdetail/getappointmentslist?filter=` +
      JSON.stringify(filterModel);
    return super.get<any>(url);
  }
  public fetch_Enum(enumType: string): Promise<CommonDropdownModel[]> {
    const path =
      this.environmentData.commonServiceUrl +
      `/general/enumsbytype/${enumType}`;

    return super.GETWITHRESOLVER<CommonDropdownModel[], CommonDropdownModel[]>(
      path,
      (response) => {
        response.forEach((item) => {
          item.displayName = this.translationService.translate(
            "Enum.Dashboard." + item.id
          );
        });

        return response;
      }
    );
  }

  getbypatientIdAppointmentIds(
    id: string,
    appointmentId: string[]
  ): Promise<ProblemdetailModel> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/problemdetailrecording/getbypatientIdAppointmentIds?id=` +
      id +
      `&appointmentId=` +
      appointmentId;
    return super.get<ProblemdetailModel>(url);
  }

  getbypatientIdAppointmentIdsOrder(
    id: string,
    appointmentId: string[]
  ): Promise<OrdermasterModel> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/ordermaster/getbypatientIdAppointmentIds?id=` +
      id +
      `&appointmentId=` +
      appointmentId;
    return super.get<OrdermasterModel>(url);
  }

  getSummaryDetail(appointmentId: string): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/SettlementMaster/getsummarydetail?appointmentId=` +
      appointmentId;
    return super.get<any>(url);
  }

  getDrugMasterFilterListExpan(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.PharmacyServiceODataUrl,
      "/drugs",
      filter,
      selector,
      skipDeleted,
      expand
    );
  }
  getDrugWithChild(
    filter: string,
    isGeneric: boolean = false,
    isStoreFound: boolean = false
  ): Promise<any> {
    const encoded =
      filter == null || filter === ""
        ? ""
        : encodeURIComponent(filter);
    let url =
      this.environmentData.PharmacyServiceUrl +
      `/drug/getDrugfilter?filter=` +
      encoded +
      `&isGeneric=` +
      isGeneric +
      `&isstorefound=` +
      isStoreFound;
    return super.get<any>(url);
  }
  saveTemplate(entity: DefaultTemplateModel): Promise<void> {
    let path = this.environmentData.commonServiceUrl + `/defaulttemplates/`;
    return super.post(path, entity);
  }

  updateSaveTemplate(entity: DefaultTemplateModel): Promise<void> {
    var path =
      this.environmentData.commonServiceUrl + `/defaulttemplates/${entity.id}`;
    return this.put(path, entity);
  }

  getData(url): Observable<any> {
    return this.http.get<any>(url);
  }
  getTemplateData(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/defaulttemplates",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdataDirectionmasters(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.cpoeServiceODataUrl,
      "/directionmasters",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdatafrequencymasters(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.cpoeServiceODataUrl,
      "/frequencymasters",
      filter,
      selector,
      skipDeleted
    );
  }
  getService(id: string): Promise<ServiceModel> {
    let url = this.environmentData.commonServiceUrl + `/services/${id}`;
    return super.get<ServiceModel>(url);
  }
  getItem(id: string): Promise<any> {
    let url = this.environmentData.inventoryServiceUrl + `/item/${id}`;
    return super.get<any>(url);
  }
  getSystemSettings(userid: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/userpreferences/findbymodname?id=` +
      userid;
    return super.get<any>(url);
  }

  getSystemSetting(userid: string): Promise<any> {
    return new Promise((resolve) => {
      let response = localStorage.getItem(
        this.translationService.translate(
          "LocalStorageConstant.UserPreferences"
        )
      );
      if (response && response != null) {
        resolve(JSON.parse(response));
      } else {
        this.getSystemSettings(userid).then((response) => {
          localStorage.setItem(
            this.translationService.translate(
              "LocalStorageConstant.UserPreferences"
            ),
            JSON.stringify(response)
          );
          resolve(response);
        });
      }
    });
  }

  getUser(id: string): Promise<any> {
    let url = this.environmentData.UserServiceUrl + `/users/${id}`;
    return super.get<any>(url);
  }

  fetchOdataDurationMasters(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.cpoeServiceODataUrl,
      "/durationmasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getEncodeDatareportdata(
    moduleId: string,
    reportId: string,
    tenantId: string,
    isdecrpy: string
  ): Promise<any> {
    var url =
      this.environmentData.commonServiceUrl +
      `/QRcodeViewer/getqrcodeviewer/?modulename=` +
      moduleId +
      `&uniquerecordid=` +
      reportId +
      `&tenantid=` +
      tenantId +
      `&decryptdata=` +
      isdecrpy;
    return super.get<any>(url);
  }

  updateTemplate(entity: DefaultTemplateModel): Promise<void> {
    var path =
      this.environmentData.commonServiceUrl + `/defaulttemplates/${entity.id}`;
    return this.put(path, entity);
  }

  getTemplateByModulename(
    userId: string,
    moduleName: string,
    doctorId?: string
  ): Promise<DefaultTemplateModel> {
    let url =
      this.environmentData.commonServiceUrl +
      `/defaulttemplates/gettemplatelist/?userId=` +
      userId +
      `&moduleName=` +
      moduleName;
    if (doctorId && doctorId !== '00000000-0000-0000-0000-000000000000') {
      url += `&doctorId=` + doctorId;
    }
    return super.get<DefaultTemplateModel>(url);
  }

  getEducationDetailList(
    fieldName: string,
    fieldValue: string
  ): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/geteducationdetaillist?fieldName=` +
      fieldName +
      "&fieldValue=" +
      fieldValue;
    return super.get<CommonDropdownModel[]>(url);
  }
  fetchOdataVisitEntry(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.cpoeServiceODataUrl,
      "/visitentries",
      filter,
      selector,
      skipDeleted
    );
  }

  getDirectAdmissionById(id: string): Promise<any> {
    let url = this.environmentData.ipdServiceUrl + `/directadmission/${id}`;
    return super.get<any>(url);
  }

  fetchOdatadiagnosiss(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.cpoeServiceODataUrl,
      "/diagnosiss",
      filter,
      selector,
      skipDeleted
    );
  }

  fetchOdatasoapnotechiefcomplains(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.cpoeServiceODataUrl,
      "/chiefcomplaints",
      filter,
      selector,
      skipDeleted
    );
  }

  getInviceCreatedOrNot(
    patientId: string,
    appointmentId: string
  ): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/invoicemaster/getInviceCreatedOrNot?patientId=` +
      patientId +
      `&appointmentId=${appointmentId}`;
    return super.get<any>(url);
  }

  getbyvitalsignsdistinct(id: string, modelname: string): Promise<any> {
    let url =
      this.environmentData.searchEngineUrl +
      `/searchengine/?Id=` +
      id +
      `&moduleName=` +
      modelname;
    return super.get<any>(url);
  }

  getbysearchenginedata(entity: any): Promise<any> {
    let path = this.environmentData.searchEngineUrl + `/searchengine/`;
    return super.post(path, entity);
  }
  inventorysearchOtherOrderData(param, moduleName): Promise<any> {
    let url =
      this.environmentData.inventoryServiceUrl +
      `/Item/getotherordersearch?filter=` +
      param +
      `&moduleName=` +
      moduleName;
    return super.get<any>(url);
  }

  investigationsearchOtherOrderData(param): Promise<any> {
    let url =
      this.environmentData.labserviceUrl +
      `/Investigation/getotherordersearch?filter=` +
      param;
    return super.get<any>(url);
  }

  servicesearchOtherOrderData(param): Promise<any> {
    let url =
      this.environmentData.commonServiceUrl +
      `/services/getotherordersearch?filter=` +
      param;
    return super.get<any>(url);
  }

  druggenericfetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.PharmacyServiceODataUrl,
      "/druggenerics",
      filter,
      selector,
      skipDeleted
    );
  }

  getApplicationConfiguration(id: string): Promise<any> {
    let url =
      this.environmentData.commonServiceUrl + `/outpatientconfiguration/${id}`;
    return super.get<any>(url);
  }

  getInvoiceMastersOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.accountingserviceODataUrl,
      "/invoicemasters",
      filter,
      selector,
      skipDeleted
    );
  }
  getInvoiceByAppointmentId(appointmentIds: string[]): Promise<any> {
    let url = this.environmentData.accountingserviceUrl + `/invoicemaster/getByAppointmentId/`;
    return super.post<any>(url, appointmentIds.toString());
  }

  getInvoiceDetailsByAppointmentIds(appointmentIds: string[]): Promise<any> {
    let url = this.environmentData.accountingserviceUrl + `/invoicemaster/getInvoiceDetailsByAppointmentIds/`;
    return super.post<any>(url, appointmentIds);
  }

  getchiefcomplaintsData(param): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/chiefcomplaints/getchiefcomplaintfilter?filter=` +
      param;
    return super.get<any>(url);
  }

  getdiagnosisData(param): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/diagnosis/getdiagnosisfilter?filter=` +
      param;
    return super.get<any>(url);
  }

  getproblemAndDiagnosisData(param): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/diagnosis/getproblemfilter?filter=` +
      param;
    return super.get<any>(url);
  }

  getDoctoreList(id: string): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl + `/Clinics/GetDoctorName?id=` + id;
    return super.get<any>(url);
  }

  getClinicId(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.cpoeServiceODataUrl,
      "/resourcecalendars",
      filter,
      selector,
      skipDeleted
    );
  }

  getDefaultTemplate(id: string): Promise<DefaultTemplateModel> {
    let url = this.environmentData.commonServiceUrl + `/defaulttemplates/${id}`;
    return super.get<DefaultTemplateModel>(url);
  }

  remove(id: string) {
    var path =
      this.environmentData.commonServiceUrl + `/defaulttemplates/${id}`;
    return this.delete(path, null);
  }

  getAllDefaulttemplates(
    filter: Filter,
    selectedId: string = "",
    moduleName: string
  ): Promise<HttpResponse<DefaultTemplateModel>> {
    let url =
      this.environmentData.commonServiceUrl +
      `/defaulttemplates?selectedId=` +
      selectedId +
      `&moduleName=` +
      moduleName +
      `&` +
      filter.getQueryString();
    return super.getResponse<DefaultTemplateModel>(url);
  }

  getNotesTemplateAllData(facilityId: string, doctorId?: string): Promise<any> {
    let path =
      this.environmentData.cpoeServiceUrl +
      `/SoapNotesTamplate/gettemplatelist?facilityId=` + facilityId;
    if (doctorId && doctorId !== '00000000-0000-0000-0000-000000000000') {
      path += `&doctorId=` + doctorId;
    }
    return super.get<any>(path);
  }

  getAllergenData(param): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/allergenmaster/getAllergenfilter?filter=` +
      param;
    return super.get<any>(url);
  }

  getorderdetailsList(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
    topRecord?: any
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.cpoeServiceODataUrl,
      "/ordermasters",
      filter,
      selector,
      skipDeleted,
      expand,
      topRecord
    );
  }

  getorderdetails(
    filter: string,
    selector: string,
    skipDeleted = false,
    expand?: string,
    topRecord?: any
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.cpoeServiceODataUrl,
      "/orderdetails",
      filter,
      selector,
      skipDeleted,
      expand,
      topRecord
    );
  }

  getEmployeeMaster(id: string): Promise<any> {
    let url = this.environmentData.Hrserviceurl + `/employeemasters/${id}`;
    return super.get<any>(url);
  }

  searchPatient(term: string): Promise<any> {
    let url =
      this.environmentData.patientServiceUrl +
      `/PatientRegistration/getpatientcodename?filter=` +
      term;
    return super.GET<any>(url);
  }

  getstatetvisecityList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/cities",
      filter,
      selector,
      skipDeleted
    );
  }

  getServicesType(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/servicetypemasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getEmployeespecialities(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/employeespecialities",
      filter,
      selector,
      skipDeleted
    );
  }

  getcurrencymasters(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/currencymasters",
      filter,
      selector,
      skipDeleted
    );
  }

  createService(entity: ServiceMasterModel): Promise<any> {
    var url = this.environmentData.commonServiceUrl + `/services/`;
    return super.post<any>(url, entity);
  }

  updatevisitentries(entity: VisitEntryModel): Promise<void> {
    var path = this.environmentData.cpoeServiceUrl + `/VisitEntry/${entity.id}`;
    return this.put(path, entity);
  }

  getAllHistoryRecords(
    filter: Filter,
    id: string,
    appointmentId?: string,
    status?: string
  ): Promise<HttpResponse<SoapNotesHistroyModel[]>> {
    var blankResponse: any = [];
    if (id != "00000000-0000-0000-0000-000000000000" && id != undefined) {
      let url =
        this.environmentData.cpoeServiceUrl +
        `/SoapNotesHistory/getHistoryData?id=` +
        id +
        `&appointmentId=` +
        appointmentId +
        `&status=` +
        status +
        `&` +
        filter.getQueryString();
      return super.getResponse<SoapNotesHistroyModel[]>(url);
    } else {
      return blankResponse;
    }
  }

  OutpatientConfigurationsfetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/OutpatientConfigurations",
      filter,
      selector,
      skipDeleted
    );
  }

  getPreviousSoapNoteChiefComplain(
    filter: Filter,
    id: string,
    appointmentId?: string,
    status?: string
  ): Promise<HttpResponse<SoapNoteChiefComplaintsModel[]>> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/SoapNoteChiefComplain/getPreviousSoapNoteChiefComplain?id=` +
      id +
      `&appointmentId=` +
      appointmentId +
      `&status=` +
      status +
      `&` +
      filter.getQueryString();
    return super.getResponse<SoapNoteChiefComplaintsModel[]>(url);
  }

  getPreviousProblemDetailRecording(
    filter: Filter,
    id: string,
    appointmentId?: string,
    status?: string
  ): Promise<HttpResponse<SoapNoteChiefComplaintsModel[]>> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/ProblemDetailRecording/getPreviousProblemDetailRecording?id=` +
      id +
      `&appointmentId=` +
      appointmentId +
      `&status=` +
      status +
      `&` +
      filter.getQueryString();
    return super.getResponse<SoapNoteChiefComplaintsModel[]>(url);
  }

  getRequisitionentryByPatientIdAndAppointmentId(
    patientId: string,
    appointmentId: string,
  ): Promise<HttpResponse<SoapNoteChiefComplaintsModel[]>> {
    let url =
      this.environmentData.labserviceUrl +
      `/requisitionentry/GetByPatientIdAndAppointmentId?patientId=` +
      patientId +
      `&appointmentId=` +
      appointmentId;
    return super.getResponse<any>(url);
  }

  getInviceByPatientIdAndAppointmentId(
    patientId: string,
    appointmentId: string
  ): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/invoicemaster/getInviceDetailsByAppointmentIdAndPatientId?patientId=${patientId}&appointmentId=${appointmentId}`;
    return super.getResponse<any>(url);
  }

  getRadiologyDetailsByInvoiceIdAndPatientId(
    patientId: string,
    invoiceId: string,
  ): Promise<HttpResponse<SoapNoteChiefComplaintsModel[]>> {
    let url =
      this.environmentData.labserviceUrl +
      `/RadiologyRequisition/getRadiologyDetailsByInvoiceIdAndPatientId?patientId=${patientId}` + `&invoiceId=${invoiceId}`;
    return super.getResponse<any>(url);
  }

  /**
   * Lists radiology requisitions for a patient (CrNo) without requiring InvoiceId.
   * Use when getRadiologyDetailsByInvoiceIdAndPatientId returns 204 — invoice link is often missing on rows.
   */
  getRadiologyRequisitionsByPatientId(
    patientId: string,
  ): Promise<HttpResponse<any[]>> {
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = 500;
    filter.orderBy = "createdAt";
    filter.direction = "desc";
    const end = new Date();
    const start = new Date();
    start.setFullYear(start.getFullYear() - 2);
    const fromDate = start.toDateString();
    const toDate = end.toDateString();
    const url =
      this.environmentData.labserviceUrl +
      `/RadiologyRequisition?selectedId=&facilityId=&fromdate=` +
      encodeURIComponent(fromDate) +
      `&todate=` +
      encodeURIComponent(toDate) +
      `&reqstatus=&patientId=` +
      encodeURIComponent(patientId) +
      `&selectedDoctor=&selectedUser=&` +
      filter.getQueryString();
    return super.getResponse<any[]>(url);
  }

  /** Full radiology requisition (same as lab RadiologyRequisitionService.getRadiology). */
  getRadiologyRequisitionById(id: string): Promise<any> {
    const url = this.environmentData.labserviceUrl + `/RadiologyRequisition/${id}`;
    return super.get<any>(url);
  }

  /** Facilities with facilityAddress expand — used for radiology print header (same as lab BindMasterData). */
  fetchFacilityListWithAddressExpand(): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/facilities",
      "",
      "id,name,displayName,locationId",
      true,
      "facilityAddress",
    );
  }

  /** Same endpoint as lab SharedService.getReferredByList — “print by” employee list. */
  getEmployeeWithPrefixListForRadiologyPrint(): Promise<any> {
    const url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeewithprefix`;
    return super.get<any>(url);
  }

  getPreviousDiagnosisDetailRecording(
    filter: Filter,
    id: string,
    appointmentId?: string,
    status?: string
  ): Promise<HttpResponse<SoapNoteChiefComplaintsModel[]>> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/DiagnosisDetailRecording/getPreviousDiagnosisDetailRecording?id=` +
      id +
      `&appointmentId=` +
      appointmentId +
      `&status=` +
      status +
      `&` +
      filter.getQueryString();
    return super.getResponse<SoapNoteChiefComplaintsModel[]>(url);
  }

  getPreviousOrderMaster(
    filter: Filter,
    id: string,
    appointmentId?: string,
    status?: string
  ): Promise<HttpResponse<OrdermasterModel[]>> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/OrderMaster/getPreviousOrderMaster?id=` +
      id +
      `&appointmentId=` +
      appointmentId +
      `&status=` +
      status +
      `&` +
      filter.getQueryString();
    return super.getResponse<OrdermasterModel[]>(url);
  }

  getPreviousPrescription(patientid) {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/patientprevioushistory/getbypatientid?patientId=` +
      patientid;
    return super.getResponse<any[]>(url);
  }

  getResultEntry(
    filter: Filter,
    patientId: string,
    isCertified: boolean = false,
    visitTypeId: string,
    fromDate: string,
    toDate: string
  ): Promise<any> {
    var path =
      this.environmentData.labserviceUrl +
      `/resultentry?patientId=` +
      patientId +
      `&isCertified=` +
      isCertified +
      `&visitTypeId=` +
      visitTypeId +
      `&fromDate=` +
      fromDate +
      `&toDate=` +
      toDate +
      `&` +
      filter.getQueryString();
    return this.get(path);
  }

  getAllInvestigationListDistinct(investigationIds: string[]): Promise<any> {
    var url =
      this.environmentData.labserviceUrl +
      "/investigation/getinvestigationlist?filter=" +
      investigationIds.toString();
    return super.get<any>(url);
  }

  getAllInvByPatId(patientId) {
    var url =
      this.environmentData.labserviceUrl +
      `/resultentry/getAllInvByPatId?patientId=` +
      patientId;
    return super.getResponse<any[]>(url);
  }

  deletePreinvoiceByAppointmentInvestigation(
    appointmentId: string,
    investigationId: string
  ) {
    var url =
      this.environmentData.accountingserviceUrl +
      `/preInvoice/deletePreInvoiceByAppointment?appointmentId=` +
      appointmentId +
      "&investigationId=" +
      investigationId;
    return this.delete(url, null);
  }

  getorganizations(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.accountingserviceODataUrl,
      "/organizations",
      filter,
      selector,
      skipDeleted
    );
  }

  getIdentificationTypes(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/identificationtypes",
      filter,
      selector,
      skipDeleted
    );
  }

  getIdentificationType(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return new Promise((resolve) => {
      let response = localStorage.getItem(
        this.translationService.translate(
          "LocalStorageConstant.IdentificationType"
        )
      );
      if (response && response != null) {
        resolve(JSON.parse(response));
      } else {
        this.getIdentificationTypes(filter, selector, skipDeleted).then(
          (response) => {
            localStorage.setItem(
              this.translationService.translate(
                "LocalStorageConstant.IdentificationType"
              ),
              JSON.stringify(response)
            );
            resolve(response);
          }
        );
      }
    });
  }

  getBedDetailsList(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string
  ): Promise<any> {
    const url = this.odataUrl(this.environmentData.ipdServiceODataUrl + '/bedslist');
    return this.post<any>(url, {
      filter: filter || null,
      selector: selector || 'displayname,id,name',
      skipDeleted: skipDeleted,
      expand: expand || null,
      topRecord: 1000
    });
  }

  getLocationListExpan(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted,
      expand
    );
  }

  getuserpreferences(userid: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/userpreferences/findbymodname?id=` +
      userid;
    return super.get<any>(url);
  }

  getBedclassById(id: string): Promise<any> {
    var url = this.environmentData.ipdServiceUrl + `/bedClass/${id}`;
    return super.get<any>(url);
  }

  getOrganisationData(id: string): Promise<any> {
    let url = this.environmentData.accountingserviceUrl + `/organization/${id}`;
    return super.get<any>(url);
  }

  getAddmissionMasters(
    filter: Filter,
    selectedId: string = " ",
    selectedWardId: string = ""
  ): Promise<HttpResponse<any>> {
    let url =
      this.environmentData.ipdServiceUrl +
      `/admissiontype?selectedId=` +
      selectedId +
      `&selectedWardId=` +
      selectedWardId +
      `&` +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }

  getBedTransfers(
    filter: Filter,
    selectedId: string = ""
  ): Promise<HttpResponse<any>> {
    let url =
      this.environmentData.ipdServiceUrl +
      `/bedtransferrequest?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }

  getBedByRoomIds(roomid: string[]): Promise<HttpResponse<any>> {
    let url =
      this.environmentData.commonServiceUrl +
      `/locations/getbyroomids?roomid=` +
      roomid.toString();
    return super.getResponse<any>(url);
  }

  fetctOdataServicesTenantMaster(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/servicetenantmaster",
      filter,
      selector,
      skipDeleted,
      expand
    );
  }

  getBussinessAcctountDetailsByTenantId(tenantId: string) {
    let url =
      this.environmentData.businessAccountserviceUrl +
      `/businessaccount/${tenantId}`;
    return super.get<any>(url);
  }
  getItemClassByItemId(id: string): Promise<any> {
    let url =
      this.environmentData.inventoryServiceUrl + `/item/GetItemClassById/` + id;
    return super.get<any>(url);
  }

  createRadiology(value: RadiologyRequisitionModel): Promise<any> {
    var path = this.environmentData.labserviceUrl + `/RadiologyRequisition/`;
    return this.post(path, value);
  }

  getSlotDetail(
    appointmentDate: any,
    doctorId: string,
    facilityId: string,
    clinicId: string,
    departmentId: string,
    tenantId: string,
    patientId: string
  ): Promise<any> {
    var path =
      this.environmentData.cpoeServiceUrl +
      `/ResourceCalendar/getbydatedoctoridshc?appoitmentdate=` +
      appointmentDate +
      "&doctorid=" +
      doctorId +
      "&facilityId=" +
      facilityId +
      "&clinicId=" +
      clinicId +
      "&departmentId=" +
      departmentId +
      "&tenantId=" +
      tenantId +
      "&patientId=" +
      patientId;
    return this.get<any>(path);
  }

  getEmployeeBySpeciality(employeeIds: string[]): Promise<void> {
    var url =
      this.environmentData.Hrserviceurl +
      "/employeemasters/getemployeebyspeciality/";
    return super.post<any>(url, employeeIds.toString());
  }

  getNoteQuestionsByQuestion(questions: string[]): Promise<void> {
    var url =
      this.environmentData.cpoeServiceUrl +
      "/NotesQuestionnaire/getnotesquestionnairebyquestion/";
    return super.post<any>(url, questions.toString());
  }

  getServicesByTypes(serviceIds: string[]): Promise<any> {
    var url =
      this.environmentData.commonServiceUrl + "/services/getservicesbytype/";
    return super.post<any>(url, serviceIds.toString());
  }

  getItemsByTypes(itemTypeIds: string[]): Promise<any> {
    var url = this.environmentData.inventoryServiceUrl + "/item/getitembytype/";
    return super.post<any>(url, itemTypeIds.toString());
  }

  getEmployeeByTypes(employeeIds: string[]): Promise<void> {
    var url =
      this.environmentData.Hrserviceurl +
      "/employeemasters/getemployeebytypes/";
    return super.post<any>(url, employeeIds.toString());
  }
  getBussinessAcctountWebhookDetailsByTenantId(tenantId: string): Promise<any> {
    let url =
      this.environmentData.businessAccountserviceUrl +
      `/businessaccount/findiyid`;
    return this.post<any>(url, tenantId);
  }

  getRetePlanByFacilityId(facilityId: string): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/OrganisationRatePlan/getbyFacilityId?facilityId=` +
      facilityId;
    return this.get<any>(url);
  }

  getclassByIds(classIds: string[]): Promise<any> {
    let url = this.environmentData.ipdServiceUrl + `/bedClass/getclassByIds`;
    return super.post<any>(url, classIds);
  }
  gettemplatetypelist(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/templateMaster",
      filter,
      selector,
      skipDeleted,
      expand
    );
  }
  getRoundNotelist(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string,
    topRecord?: any
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.cpoeServiceODataUrl,
      "/patientconsultationsoapnotesseq",
      filter,
      selector,
      skipDeleted,
      expand,
      topRecord
    );
  }
  getRoundNote(
    tenantId?: string,
    visitNumberId?: string,
    templateId?: string
  ): Promise<HttpResponse<any>> {
    let url =
      this.environmentData.cpoeServiceODataUrl +
      `/patientconsultationsoapnotesseq?tenantId=` +
      tenantId +
      `&visitNumberId=` +
      visitNumberId +
      `&templateId=` +
      templateId;
    return super.getResponse<any>(url);
  }

  fetchItemTypeMasterOData(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.InventoryServiceODataUrl,
      "/itemtypemaster",
      filter,
      selector,
      skipDeleted
    );
  }

  getConsultationService(filter: string): Promise<any> {
    let url =
      this.environmentData.commonServiceUrl +
      `/services/getConsultationService?filter=` +
      filter;
    return this.get<any>(url);
  }

  getPatientregistrationcrno(crNo: string): Promise<any> {
    let url =
      this.environmentData.patientServiceUrl +
      `/PatientRegistration/getbycrno?crno=` +
      crNo +
      ``;
    return super.GET<any>(url);
  }

  getPatientregistrationcrnoFromCpoe(crNo: string): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl +
      `/PatientRegistration/getbycrno?crno=` +
      crNo;
    return super.GET<any>(url);
  }

  getRatePlan(id: string): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl + `/OrganisationRatePlan/${id}`;
    return super.get<any>(url);
  }

  getApplicationConfigurationList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/generalapplicationconfigurations",
      filter,
      selector,
      skipDeleted
    );
  }

  getTimeZoneData(id: string): Promise<any> {
    var url = this.environmentData.commonServiceUrl + `/TimeZones/${id}`;
    return super.get<any>(url);
  }

  getSystemUserSetting(userid: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/userpreferences/findbymodname?id=` +
      userid;
    return super.get<any>(url);
  }

  getResourceCalendar(id: string): Promise<ResourceCalendar> {
    let url = `${this.environmentData.cpoeServiceUrl}/ResourceCalendar/${id}`;
    return super.get<ResourceCalendar>(url);
  }

  getPharmacyDispEntryList(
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
    invType: string = ""
  ): Promise<any> {
    if (fromdate != '') {
      fromdate = new Date(fromdate).toDateString();
    }
    if (todate != '') {
      todate = new Date(todate).toDateString();
    }
    var url = "";
    if (invType.toLowerCase() == "pending") {
      url =
        this.environmentData.PharmacyServiceUrl +
        `/dispentry?selectedId=` +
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
    } else {
      url =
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
    }
    return super.getResponse<any>(url);
  }

  getlocationList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted
    );
  }

  getLocationList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted
    );
  }

  fetch_Enum_From_BillingService(enumType: string): Promise<any> {
    var url =
      this.environmentData.accountingserviceUrl +
      `/general/enumsbytype/` +
      enumType;
    return super.get<any>(url);
  }

  getVisitByAppointmentIds(appointmentIds: string[]): Promise<any> {
    var url =
      this.environmentData.cpoeServiceUrl +
      "/VisitEntry/getbyappointmentids";
    return super.post<any>(url, appointmentIds.toString());
  }

  getAdmissionByAppointmentIds(appointmentIds: string[]): Promise<any> {
    var url =
      this.environmentData.ipdServiceUrl +
      "/directadmission/getbyadmissionids";
    return super.post<any>(url, appointmentIds.toString());
  }

  fetchOdataBedData(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted
    );
  }

  getUserDetailsByIds(userIds: string[]): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      "/users/getuserdetailsbyids";
    return super.post<any>(url, userIds);
  }

  getPharmacyBillingList(appointmentIds: string[]): Promise<any> {
    var url =
      this.environmentData.PharmacyServiceUrl +
      "/PharmacyBilling/getbyappointmentids";
    return super.post<any>(url, appointmentIds.toString());
  }

  getDispensDetailsByIds(appointmentIds: string[]): Promise<any> {
    var url =
      this.environmentData.PharmacyServiceUrl +
      "/dispentry/getbydispids";
    return super.post<any>(url, appointmentIds.toString());
  }

  getPharmacyByPatientData(patientIds: string[]): Promise<any> {
    var url =
      this.environmentData.accountingserviceUrl +
      "/invoicemaster/getbypatientids";
    return super.post<any>(url, patientIds.toString());
  }

  getOrderDetailsBasedOnId(orderIds: string[]): Promise<any> {
    var url =
      this.environmentData.cpoeServiceUrl +
      "/ordermaster/getOrderDetailsBasedOnIds";
    return super.post<any>(url, orderIds.toString());
  }

  getbyPatientIds(patientIds: string[]): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getbypatientids";
    return super.post<any>(url, patientIds.toString());

  }
  getDoctorNamesByIds(ids): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl + `/Clinics/GetDoctorNamesByIds`;
    return super.post<any>(url, ids);
  }

  // ===== Lab Requisition Methods =====

  createRequisitionEntry(entity: any): Promise<any> {
    var url = this.environmentData.labserviceUrl + '/requisitionentry/';
    return super.post<any>(url, entity);
  }

  getRequisitionEntryGroupedByCode(
    patientId: string,
    facilityId: string,
    selectedId: string = '',
    fromDate: string = '',
    toDate: string = '',
    reqstatus: string = '',
    selectedDoctor: string = '',
    selectedUser: string = '',
    pageNumber: number = 1,
    pageSize: number = 200
  ): Promise<HttpResponse<any>> {
    const fromdate = fromDate ? new Date(fromDate).toDateString() : '';
    const todate = toDate ? new Date(toDate).toDateString() : '';
    const url =
      this.environmentData.labserviceUrl +
      `/requisitionentry/grouped-by-code?selectedId=` + (selectedId || '') +
      `&facilityId=` + (facilityId || '') +
      `&fromdate=` + fromdate +
      `&todate=` + todate +
      `&reqstatus=` + (reqstatus || '') +
      `&patientId=` + (patientId || '') +
      `&selectedDoctor=` + (selectedDoctor || '') +
      `&selectedUser=` + (selectedUser || '') +
      // API expects `page` and `perpage` (lab-requisitions uses this naming).
      `&page=` + pageNumber +
      `&perpage=` + pageSize;
    return super.getResponse<any>(url);
  }

  /** Fetch lab requisition statuses by requisition entry IDs (OData). Returns { value: [{ requisitionentryId, reqStatus }, ...] }. */
  getRequisitionStatus(requisitionIds: string[]): Promise<{ value?: any[] }> {
    if (!requisitionIds || requisitionIds.length === 0) {
      return Promise.resolve({ value: [] });
    }
    const cleanIds = requisitionIds
      .filter((id) => id)
      .map((id) => String(id).trim())
      .filter((id) => id.length > 0);
    if (cleanIds.length === 0) return Promise.resolve({ value: [] });
    const idList = cleanIds.join(',');
    const filter = `requisitionentryId in (${idList})`;
    return super.FETCH_ODATA(
      this.environmentData.labserviceODataUrl,
      '/requisitionstatus',
      filter,
      '*',
      false
    ) as Promise<{ value?: any[] }>;
  }

  sendRequisitionStatus(entity: any): Promise<any> {
    var url = this.environmentData.labserviceUrl + '/requisitionstatus/';
    return super.post<any>(url, entity);
  }

  /** Get requisition status display values from lab API (general/enumsbytype/RequisitionStatus). */
  getRequisitionStatusEnums(): Promise<any[]> {
    const url = this.environmentData.labserviceUrl + '/general/enumsbytype/RequisitionStatus';
    return super.get<any>(url).then((res) => (Array.isArray(res) ? res : res?.value ?? res?.data ?? []));
  }

  getPatientFromBothServices(patientId: string): Promise<any> {
    // Try patient service first, then CPOE service
    return this.getPatientregistration(patientId)
      .then(response => {
        console.log('Patient found in main service:', patientId);
        return response;
      })
      .catch(error => {
        console.log('Patient not in main service, trying CPOE service:', patientId);
        return this.getPatientregistrationcrnoFromCpoe(patientId)
          .then(cpoeResponse => {
            console.log('Patient found in CPOE service:', patientId);
            return cpoeResponse;
          })
          .catch(cpoeError => {
            console.error('Patient not found in either service:', patientId);
            throw new Error(`Patient ${patientId} not found in either service`);
          });
      });
  }

  registerPatientFromCpoe(id: string): Promise<any> {
    let url = this.environmentData.patientServiceUrl + `/PatientRegistration/importpatientfromcpoe/${id}`;
    return super.post<any>(url, {});
  }
}

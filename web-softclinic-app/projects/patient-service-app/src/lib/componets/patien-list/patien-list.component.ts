import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import {
  CommonDropdownModel,
  CommonMethod,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { PatientInfoService } from "../../services/patient-info-service";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { SharedService } from "../../services/shared.service";
import { FormControl, FormGroup } from "@angular/forms";
import { PatientregistrationsDetailComponent } from "../patientregistrations/patientregistrations-detail.component";
import { DatePipe } from "@angular/common";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { NgxSpinnerService } from "ngx-spinner";
import { PatientregistrationService } from "../../services/patientregistration-service";
import { FormValidationService, ResourceTranslationService } from "pck-general-components";
import { SafeDateFormatter } from "common-service-app";

@Component({
  selector: "gc-patien-list",
  templateUrl: "./patien-list.component.html",
  styleUrls: ["./patien-list.component.scss"],
})
export class PatienListComponent implements OnInit, OnChanges {
  @Output() onPatientSelect = new EventEmitter<any>();
  @Input() tableListName: string = "Patient-list";
  @Output() onCancle = new EventEmitter<any>();
  @Input() HideVisibilityAddPatient: boolean;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContentP", { static: true }) modalContent: TemplateRef<any>;
  @Input() item: any;
  @Input() patientItemType: string;
  @Input() facilityId;
  @Input() selectedAppointmentDate: string;
  @Input() selectedAppointmentTime: string;
  patientTypeBool: boolean;
  isApiInProgress: boolean = false;
  datasource = new MatTableDataSource<any>([]);
  selectedId: string = "";
  public filterData: (value: string) => Promise<CommonDropdownModel[]>;
  public filterUrl: string;
  patientType: CommonDropdownModel[] = [];
  registrationType: CommonDropdownModel[] = [];
  genderData: CommonDropdownModel[] = [];
  cityData: CommonDropdownModel[] = [];

  public types: CommonDropdownModel[] = [];
  public locationdata: CommonDropdownModel[] = [];
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedTypeId: string = "";
  selectedFnameId: string = "";
  selectedContactNo: string = "";
  selectedRegTypeId: string = "";
  modalReference: any;

  patientListformGroup = new FormGroup({
    facilityId: new FormControl(),
  });

  facilityData: any;

  constructor(
    private patientinfoservice: PatientInfoService,
    public modalService: NgbModal,
    private sharedService: SharedService,
    private commonMethod: CommonMethod,
    public datepipe: DatePipe,
    private spinner: NgxSpinnerService,
    public patientRegistrationService: PatientregistrationService,
    private formValidationService: FormValidationService,
    private translationService: ResourceTranslationService
  ) { }

  /** Resolves facility for API + dropdown when `@Input() facilityId` or `item.facilityId` is set. */
  private getEffectiveFacilityId(): string | null {
    const fromInput = this.facilityId;
    const fromItem =
      this.item && typeof this.item === "object" ? this.item.facilityId : null;
    const id = fromInput ?? fromItem;
    if (id == null || id === "") {
      return null;
    }
    return id as string;
  }

  /** Keeps `patientListformGroup.facilityId` in sync so `gc-mat-select` shows the default. */
  private syncFacilityFormControl(): void {
    const id = this.getEffectiveFacilityId();
    this.patientListformGroup.controls["facilityId"].setValue(id, {
      emitEvent: false,
    });
  }

  ngOnInit() {
    if (this.patientItemType == "OPD" || this.patientItemType == "WalkIn") {
      this.patientTypeBool = false;
    } else {
      this.patientTypeBool = true;
    }

    this.prepareDataSource();

    const userId = this.commonMethod.getTokenValue("UserId");
    this.commonMethod.getFacilityUserRole(userId).then((response: any) => {
      this.facilityData = response;
      this.syncFacilityFormControl();
    });

    if (!this.facilityId) {
      this.sharedService.getSystemSetting(userId).then((response) => {
        if (response?.facilityId) {
          this.facilityId = response.facilityId;
          this.syncFacilityFormControl();
          if (this.tableComponent) {
            this.tableComponent.refresh();
          }
        }
      });
    } else {
      this.syncFacilityFormControl();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes["facilityId"] && !changes["item"]) {
      return;
    }
    this.syncFacilityFormControl();
    if (!this.tableComponent) {
      return;
    }
    const facChange = changes["facilityId"];
    const itemChange = changes["item"];
    const shouldRefresh =
      (facChange && !facChange.firstChange) ||
      (itemChange && !itemChange.firstChange);
    if (shouldRefresh) {
      this.tableComponent.refresh();
    }
  }

  onFacilitySelection(event) {
    this.facilityId = event;
    this.syncFacilityFormControl();
    this.tableComponent.refresh();
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "patientType") {
      if (selectedColumn) this.selectedTypeId = selectedColumn.id;
      else this.selectedTypeId = "";
    }
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedFnameId = selectedColumn.id;
      else this.selectedFnameId = "";
    }
    if (event.columnName === "registrationType") {
      if (selectedColumn) this.selectedRegTypeId = selectedColumn.id;
      else this.selectedRegTypeId = "";
    }
    if (event.columnName === "contactNo") {
      if (selectedColumn) this.selectedContactNo = selectedColumn.id;
      else this.selectedContactNo = "";
    }

    this.tableComponent.refresh();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          // Prevent multiple concurrent API calls. Benign dedup — not an error, so don't log at error level.
          if (this.isApiInProgress) {
            resolve([]);
            return;
          }
          
          this.isApiInProgress = true;
          
          // Validate facility configuration
          const facilityId = this.getEffectiveFacilityId();
          if (!facilityId) {
            this.handleConfigurationError('No facility ID configured for patient list');
            this.isApiInProgress = false;
            reject('Configuration error: Missing facility ID');
            return;
          }
          
          const selectedId = this.getSelectedId();
          
          this.patientinfoservice
            .getPatientregistrationsFacilityWIse(
              filter,
              selectedId,
              this.selectedTypeId,
              this.selectedRegTypeId,
              facilityId
            )

            .then((response: any) => {
              // Validate API response
              if (!this.validatePatientApiResponse(response)) {
                this.handleEmptyDataScenario();
                this.isApiInProgress = false;
                resolve([]);
                return;
              }
              
              this.BindMasterData()
                .then(() => {
                  if (
                    this.item &&
                    (this.item == "Pharmacy-POS" ||
                      this.item === "Pharmacy-Return" ||
                      this.item === "IPD Dashboard" ||
                      this.item === "bedtransfer") &&
                    this.patientItemType &&
                    this.patientItemType == "IPD"
                  ) {
                    let patientData = [];
                    this.sharedService
                      .getAdmittedPatientList()
                      .then(async (responsedata: any) => {
                        var pateintIds = responsedata.map((x) => ({
                          patientId: x.patientId,
                          code: x.code,
                          bedId: x.bedId,
                        }));
                        var patientIdList = pateintIds.map((x) => x.patientId);
                        const patientDetails =
                          await this.patientRegistrationService.getPatientListDist(
                            patientIdList
                          );
                        pateintIds.forEach((x) => {
                          const found = patientDetails.find(
                            (y) => y.id == x.patientId
                          );
                          if (found) {
                            found.AddCrNo = x.code;
                            found.bedId = x.bedId;
                            patientData.push(found);
                          }
                        });
                        this.sharedService
                          .fetchOdataBedData("", "")
                          .then((bedData: any) => {
                            patientData.forEach((element: any) => {
                              const bedInfo = bedData.value.find(
                                (y) => y.id === element.bedId
                              );
                              if (bedInfo && bedInfo.name) {
                                element.Bed = bedInfo.name;
                              }
                              element.registrationDate = SafeDateFormatter.format(
                                this.datepipe,
                                element.patregi.registrationDate,
                                this.commonMethod.dateTimepipeFormat
                              );
                              //element.dob = this.datepipe.transform(new Date(Date.parse(element.dob)), this.commonMethod.datepipeFormat);
                              const patientType = this.patientType.find(
                                (x) => x.id === element.patregi.patienttypeId
                              );
                              if (patientType) {
                                element.patientType = patientType.displayName;
                              }
                              const registrationType =
                                this.registrationType.find(
                                  (y) =>
                                    y.id === element.patregi.registrationtypeId
                                );
                              if (registrationType) {
                                element.registrationtype =
                                  registrationType.displayName;
                              }

                              if (
                                this.genderData &&
                                this.genderData.length > 0
                              ) {
                                const gender = this.genderData.find(
                                  (y) => y.id === element.patregi.gender
                                );
                                if (element.patregi.dob) {
                                  if (gender) {
                                    element.gender =
                                      this.commonMethod.CalculateAgeGender(
                                        element.patregi.dob,
                                        gender.displayName
                                      );
                                  }
                                } else {
                                  element.gender = gender.displayName;
                                }
                              }

                              element.dob = SafeDateFormatter.format(
                                this.datepipe,
                                element.patregi.dob,
                                this.commonMethod.datepipeFormat
                              );

                              if (this.cityData && this.cityData.length > 0) {
                                const city = this.cityData.find(
                                  (y) =>
                                    y.id === element.patientContactDetail.cityId
                                );
                                if (city) {
                                  element.cityName = city.displayName;
                                }
                              }
                              element.contactNo =
                                element.patientContactDetail.mobileNo;
                            });
                            if (this.patientItemType === "IPD") {
                              patientData.sort((a, b) =>
                                b.AddCrNo.localeCompare(a.AddCrNo)
                              );
                            }
                            // SwalLoaderUtility.hideLoader();
                            // this.isApiInProgress = false;
                            this.isApiInProgress = false;
                            resolve(patientData);
                          });
                      });
                  } else if (
                    this.item &&
                    (this.item == "Pharmacy-POS" ||
                      this.item === "Pharmacy-Return") &&
                    this.patientItemType &&
                    this.patientItemType == "WalkIn"
                  ) {
                    this.sharedService
                      .getWalkInPatientDetails(filter)
                      .then(async (patientresponse: any) => {
                        patientresponse.body.forEach((patientDetails: any) => {
                          patientDetails.registrationDate = SafeDateFormatter.format(
                            this.datepipe,
                            patientDetails.registrationDate,
                            this.commonMethod.dateTimepipeFormat
                          );
                          patientDetails.displayName = patientDetails
                            ? patientDetails.firstName +
                            " " +
                            (patientDetails.middleName
                              ? patientDetails.middleName + " "
                              : "") +
                            (patientDetails.lastName
                              ? patientDetails.lastName
                              : "")
                            : null;
                          //element.dob = this.datepipe.transform(new Date(Date.parse(element.dob)), this.commonMethod.datepipeFormat);
                          const patientType = this.patientType.find(
                            (x) => x.id === patientDetails.patienttypeId
                          );
                          if (patientType) {
                            patientDetails.patientType =
                              patientType.displayName;
                          }
                          const registrationType = this.registrationType.find(
                            (y) => y.id === patientDetails.registrationtypeId
                          );
                          if (registrationType) {
                            patientDetails.registrationtype =
                              registrationType.displayName;
                          }

                          if (
                            this.genderData &&
                            this.genderData.length > 0 &&
                            patientDetails.gender
                          ) {
                            const gender = this.genderData.find(
                              (y) => y.id === patientDetails.gender
                            );
                            if (patientDetails.dob) {
                              if (gender) {
                                patientDetails.gender =
                                  this.commonMethod.CalculateAgeGender(
                                    patientDetails.dob,
                                    gender.displayName
                                  );
                              }
                              patientDetails.dob = SafeDateFormatter.format(
                                this.datepipe,
                                patientDetails.dob,
                                this.commonMethod.datepipeFormat
                              );
                            } else {
                              patientDetails.gender = gender.displayName
                                ? gender.displayName
                                : "";
                            }
                          }
                          if (
                            this.cityData &&
                            this.cityData.length > 0 &&
                            patientDetails.cityId
                          ) {
                            const city = this.cityData.find(
                              (y) => y.id === patientDetails.cityId
                            );
                            if (city) {
                              patientDetails.cityName = city.displayName;
                            }
                          }
                          patientDetails.contactNo = patientDetails.mobileNo;

                          patientresponse.body.sort((a, b) =>
                            b.code.localeCompare(a.code)
                          );
                          // Swal.close();
                          // this.isApiInProgress = false;
                          this.spinner.hide("patientSpinner");
                          this.isApiInProgress = false;
                          resolve(patientresponse);
                        });
                      });

                    // } else if (
                    //   this.item &&
                    //   (this.item == "Pharmacy-POS" ||
                    //     this.item === "Pharmacy-Return" ||
                    //     this.item === "IPD Dashboard" ||
                    //     this.item === "bedtransfer") &&
                    //   this.patientItemType &&
                    //   this.patientItemType == "OPD"
                    // ) {
                    //   let patientData = [];
                    //   this.sharedService
                    //     .getAdmittedPatientList()
                    //     .then((responsedata: any) => {
                    //       var pateintIds = responsedata.map((x) => x.patientId);
                    //       pateintIds.forEach((x) => {
                    //         patientData = response.body.filter((y) => y.id != x);
                    //         // if(!found) {
                    //         //   patientData.push(found)
                    //         // }
                    //       });
                    //     })
                    //     .then(() => {
                    //       patientData.forEach((element: any) => {
                    //         element.registrationDate = this.datepipe.transform(
                    //           new Date(Date.parse(element.patregi.registrationDate)),
                    //           this.commonMethod.dateTimepipeFormat
                    //         );
                    //         //element.dob = this.datepipe.transform(new Date(Date.parse(element.dob)), this.commonMethod.datepipeFormat);
                    //         const patientType = this.patientType.find(
                    //           (x) => x.id === element.patienttypeId
                    //         );
                    //         if(patientType) {
                    //           element.patientType = patientType.displayName;
                    //         }
                    //         const registrationType = this.registrationType.find(
                    //           (y) => y.id === element.registrationtypeId
                    //         );
                    //         if(registrationType) {
                    //           element.registrationtype =
                    //             registrationType.displayName;
                    //         }

                    //         if(this.genderData && this.genderData.length > 0) {
                    //           const gender = this.genderData.find(
                    //             (y) => y.id === element.gender
                    //           );
                    //           if(element.dob) {
                    //             if(gender) {
                    //               element.gender =
                    //                 this.commonMethod.CalculateAgeGender(
                    //                   element.dob,
                    //                   gender.displayName
                    //                 );
                    //             }
                    //           } else {
                    //             element.gender = gender.displayName;
                    //           }
                    //         }

                    //         element.dob = this.datepipe.transform(
                    //           new Date(Date.parse(element.dob)),
                    //           this.commonMethod.datepipeFormat
                    //         );

                    //         if(this.cityData && this.cityData.length > 0) {
                    //           const city = this.cityData.find(
                    //             (y) => y.id === element.cityId
                    //           );
                    //           if(city) {
                    //             element.cityName = city.displayName;
                    //           }
                    //         }
                    //       });
                    //       // SwalLoaderUtility.hideLoader();
                    //       // this.isApiInProgress = false;
                    //       this.spinner.hide('patientSpinner');
                    //       resolve(patientData);
                    //     })
                    //     .catch((reason) => {
                    //       console.log(reason.statusCode);
                    //       if(reason.statusCode && reason.statusCode == 403) {
                    //         response.body.forEach((element: any) => {
                    //           element.registrationDate = this.datepipe.transform(
                    //             new Date(Date.parse(element.registrationDate)),
                    //             this.commonMethod.dateTimepipeFormat
                    //           );
                    //           //element.dob = this.datepipe.transform(new Date(Date.parse(element.dob)), this.commonMethod.datepipeFormat);
                    //           const patientType = this.patientType.find(
                    //             (x) => x.id === element.patienttypeId
                    //           );
                    //           if(patientType) {
                    //             element.patientType = patientType.displayName;
                    //           }
                    //           const registrationType = this.registrationType.find(
                    //             (y) => y.id === element.registrationtypeId
                    //           );
                    //           if(registrationType) {
                    //             element.registrationtype =
                    //               registrationType.displayName;
                    //           }

                    //           if(this.genderData && this.genderData.length > 0) {
                    //             const gender = this.genderData.find(
                    //               (y) => y.id === element.gender
                    //             );
                    //             if(element.dob) {
                    //               if(gender) {
                    //                 element.gender =
                    //                   this.commonMethod.CalculateAgeGender(
                    //                     element.dob,
                    //                     gender.displayName
                    //                   );
                    //               }
                    //             } else {
                    //               element.gender = gender.displayName;
                    //             }
                    //           }

                    //           element.dob = this.datepipe.transform(
                    //             new Date(Date.parse(element.dob)),
                    //             this.commonMethod.datepipeFormat
                    //           );

                    //           if(this.cityData && this.cityData.length > 0) {
                    //             const city = this.cityData.find(
                    //               (y) => y.id === element.cityId
                    //             );
                    //             if(city) {
                    //               element.cityName = city.displayName;
                    //             }
                    //           }
                    //         });
                    //         // SwalLoaderUtility.hideLoader();
                    //         // this.isApiInProgress = false;
                    //         this.spinner.hide('patientSpinner');
                    //         resolve(response);
                    //       }
                    //     });
                  } else {
                    response.body.forEach((element: any) => {
                      element.registrationDate = SafeDateFormatter.format(
                        this.datepipe,
                        element.registrationDate,
                        this.commonMethod.dateTimepipeFormat
                      );
                      //element.dob = this.datepipe.transform(new Date(Date.parse(element.dob)), this.commonMethod.datepipeFormat);
                      const patientType = this.patientType.find(
                        (x) => x.id === element.patienttypeId
                      );
                      if (patientType) {
                        element.patientType = patientType.displayName;
                      }
                      const registrationType = this.registrationType.find(
                        (y) => y.id === element.registrationtypeId
                      );
                      if (registrationType) {
                        element.registrationtype = registrationType.displayName;
                      }

                      if (this.genderData && this.genderData.length > 0) {
                        const gender = this.genderData.find(
                          (y) => y.id === element.gender
                        );
                        if (element.dob) {
                          if (gender) {
                            element.gender =
                              this.commonMethod.CalculateAgeGender(
                                element.dob,
                                gender.displayName
                              );
                          }
                        } else {
                          element.gender = gender.displayName;
                        }
                      }

                      element.dob = SafeDateFormatter.format(
                        this.datepipe,
                        element.dob,
                        this.commonMethod.datepipeFormat
                      );

                      if (this.cityData && this.cityData.length > 0) {
                        const city = this.cityData.find(
                          (y) => y.id === element.cityId
                        );
                        if (city) {
                          element.cityName = city.displayName;
                        }
                      }
                    });
                    this.isApiInProgress = false;

                    resolve(response);
                  }
                })
                .catch((reason) => {
                  this.handleMasterDataError(reason);
                  reject(reason);
                });
            })
            .catch((reason) => {
              this.handlePatientLoadError(reason);
              reject(reason);
            });
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      let current = this;
      if (
        !current.patientType ||
        current.patientType.length == 0 ||
        !current.registrationType ||
        current.registrationType.length == 0 ||
        !current.cityData ||
        current.cityData.length == 0
      ) {
        Promise.all([
          this.patientinfoservice.getpattypelist(),
          this.patientinfoservice.getregtypelist(),
          this.patientinfoservice.fetch_Enum_Gender("Gender"),
          this.sharedService.getstatetvisecityList("", ""),
        ]).then(function (response: any) {
          current.patientType = response[0]?.value ?? [];
          current.registrationType = response[1]?.value ?? [];
          current.genderData = response[2] ?? [];
          current.cityData = response[3]?.value ?? [];
          resolve(undefined as void);
        }).catch((error) => {
          reject(error);
        });
      } else {
        resolve(undefined as void);
      }
    });
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "PatientRegistration.CrNumber",
      name: "crNumber",
      orderBy: "crNumber",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "PatientRegistration.RegistrationType",
      name: "registrationType",
      orderBy: "registrationType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientRegistration.PatientType",
      name: "patientType",
      orderBy: "patientType",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Common.PatientName",
      name: "patientName",
      orderBy: "patientName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "PatientRegistration.RegistrationDate",
      name: "registrationDate",
      orderBy: "registrationDate",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Common.Gender",
      name: "gender",
      orderBy: "gender",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "status",
      orderBy: "status",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientRegistration.ContactNo",
      name: "contactNo",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
  ];

  onItemSelect(row: any) {
    this.onPatientSelect.emit(row);
  }

  modalClose() {
    this.modalReference.close();
  }

  CallBackOnCancel(event) {
    this.modalReference.close();
  }

  CallBackOnSubmit(event) {
    this.onPatientSelect.emit(event);
    this.modalReference.close();
  }

  // Privacy-compliant helper methods for data validation and error handling
  
  /**
   * Gets the selected ID for patient filtering
   */
  private getSelectedId(): string {
    return this.selectedCodeId ||
           this.selectedNameId ||
           this.selectedFnameId ||
           this.selectedContactNo ||
           this.selectedRegTypeId ||
           "";
  }

  /**
   * Validates patient API response without exposing sensitive data
   */
  private validatePatientApiResponse(response: any): boolean {
    if (!response) {
      this.logSafeError('Patient API returned null response');
      return false;
    }
    
    if (!response.body) {
      this.logSafeError('Patient API returned response without body');
      return false;
    }
    
    if (!Array.isArray(response.body)) {
      this.logSafeError('Patient API returned non-array body');
      return false;
    }
    
    return true;
  }

  /**
   * Handles configuration errors with user-friendly messages
   */
  private handleConfigurationError(message: string): void {
    this.logSafeError(message);
    this.showUserMessage('Configuration error. Please contact system administrator.');
  }

  /**
   * Handles empty data scenarios gracefully
   */
  private handleEmptyDataScenario(): void {
    this.logSafeError('No patient data available for current facility');
    this.showUserMessage('No patients found for the selected criteria. Please try different search parameters.');
  }

  /**
   * Handles patient data loading errors
   */
  private handlePatientLoadError(error: any): void {
    this.isApiInProgress = false;
    
    const errorMessage = this.getErrorMessage(error);
    this.logSafeError('Patient list load failed', {
      errorCode: error?.code || error?.status || 'UNKNOWN',
      errorType: error?.name || 'API_ERROR',
      timestamp: new Date().toISOString()
    });
    
    this.showUserMessage(errorMessage);
  }

  /**
   * Handles master data loading errors
   */
  private handleMasterDataError(error: any): void {
    this.isApiInProgress = false;
    
    this.logSafeError('Master data load failed', {
      errorCode: error?.code || error?.status || 'UNKNOWN',
      timestamp: new Date().toISOString()
    });
    
    this.showUserMessage('Unable to load reference data. Please refresh the page and try again.');
  }

  /**
   * Gets user-friendly error message based on error type
   */
  private getErrorMessage(error: any): string {
    if (error?.status === 403 || error?.code === 403) {
      return 'Access denied. Please check your permissions.';
    }
    
    if (error?.status === 404 || error?.code === 404) {
      return 'Patient data not found. Please verify facility configuration.';
    }
    
    if (error?.status === 500 || error?.code === 500) {
      return 'Server error occurred. Please try again later.';
    }
    
    if (error?.name === 'TimeoutError' || error?.message?.includes('timeout')) {
      return 'Request timed out. Please check your connection and try again.';
    }
    
    return 'Unable to load patient list. Please try again or contact support.';
  }

  /**
   * Safe error logging without exposing sensitive data
   */
  private logSafeError(message: string, context?: any): void {
    const safeContext = {
      timestamp: new Date().toISOString(),
      component: 'PatientListComponent',
      facilityId: 'REDACTED',
      userId: 'REDACTED',
      patientItemType: this.patientItemType,
      tableListName: this.tableListName,
      ...context
    };
    
    console.error(`[PATIENT_LIST_ERROR] ${message}`, safeContext);
  }

  /**
   * Shows user-friendly messages
   */
  private showUserMessage(message: string): void {
    try {
      const translatedMessage = this.translationService.translate(message) || message;
      this.formValidationService.showFailerToast(translatedMessage);
    } catch (error) {
      // Fallback to basic alert if translation service fails
      console.warn('Translation service failed, using fallback message');
      alert(message);
    }
  }

  /**
   * Enhanced modal opening with error handling
   */
  public addPatientOnClick(content) {
    try {
      this.modalReference = this.commonMethod.OpenNgbModal(
        content,
        false,
        true,
        null,
        "lg",
        "centre-popup-custom"
      );
      
      if (!this.modalReference) {
        throw new Error('Modal reference is null');
      }
      
      this.modalReference.result.then(
        () => {
          console.log("Patient registration modal closed successfully");
        },
        (reason) => {
          this.logSafeError('Patient registration modal dismissed', { reason });
        }
      );
    } catch (error) {
      this.logSafeError('Failed to open patient registration modal', { error: error.message });
      this.showUserMessage('Unable to open patient registration form. Please try again.');
    }
  }
}

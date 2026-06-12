import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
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
import { FormGroup } from "@angular/forms";
import { DatePipe } from "@angular/common";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { SafeDateFormatter } from "../../utilities/safe-date-formatter";
import { NgxSpinnerService } from "ngx-spinner";

@Component({
  selector: "gc-patien-list",
  templateUrl: "./patien-list.component.html",
  styleUrls: ["./patien-list.component.scss"],
})
export class PatienListComponent implements OnInit {
  @Output() onPatientSelect = new EventEmitter<any>();
  @Output() onCancle = new EventEmitter<any>();
  @Input() HideVisibilityAddPatient: boolean;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContentP", { static: true }) modalContent: TemplateRef<any>;
  @Input() item: any;
  @Input() patientItemType: string;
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
  formGroup: FormGroup;
  @Input() tableListName: string = "Patient-List";

  constructor(
    private patientinfoservice: PatientInfoService,
    public modalService: NgbModal,
    private sharedService: SharedService,
    private commonMethod: CommonMethod,
    public datepipe: DatePipe,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit() {
    if (this.patientItemType == "OPD") {
      this.patientTypeBool = false;
    } else {
      this.patientTypeBool = true;
    }
    this.prepareDataSource();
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
          /*  if(this.isApiInProgress) {
             reject('API already in progress');
             return;
           }
           this.isApiInProgress = true; */
          this.isApiInProgress = true;
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId
            ? this.selectedNameId
            : this.selectedFnameId
            ? this.selectedFnameId
            : this.selectedContactNo
            ? this.selectedContactNo
            : this.selectedRegTypeId;
          this.patientinfoservice
            .getPatientregistrationsFacilityWIse(
              filter,
              selectedId,
              this.selectedTypeId,
              this.selectedRegTypeId,
              this.item.facilityId
            )

            .then((response: any) => {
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
                      .then((responsedata: any) => {
                        var pateintIds = responsedata.map((x) => ({
                          patientId: x.patientId,
                          code: x.code,
                          bedId: x.bedId,
                        }));

                        pateintIds.forEach((x) => {
                          const found = response.body.find(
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
                              const registrationType =
                                this.registrationType.find(
                                  (y) => y.id === element.registrationtypeId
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
                      this.item === "Pharmacy-Return" ||
                      this.item === "IPD Dashboard" ||
                      this.item === "bedtransfer") &&
                    this.patientItemType &&
                    this.patientItemType == "OPD"
                  ) {
                    let patientData = [];
                    this.sharedService
                      .getAdmittedPatientList()
                      .then((responsedata: any) => {
                        var pateintIds = responsedata.map((x) => x.patientId);
                        pateintIds.forEach((x) => {
                          patientData = response.body.filter((y) => y.id != x);
                          // if(!found) {
                          //   patientData.push(found)
                          // }
                        });
                      })
                      .then(() => {
                        patientData.forEach((element: any) => {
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
                            element.registrationtype =
                              registrationType.displayName;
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
                        // SwalLoaderUtility.hideLoader();
                        this.isApiInProgress = false;
                        resolve(patientData);
                      })
                      .catch((reason) => {
                        console.log(reason.statusCode);
                        if (reason.statusCode && reason.statusCode == 403) {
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
                              element.registrationtype =
                                registrationType.displayName;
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
                          // SwalLoaderUtility.hideLoader();
                          this.isApiInProgress = false;
                          resolve(response);
                        }
                      });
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
                  this.isApiInProgress = false;
                  reject(reason);
                });
            })
            .catch((reason) => {
              this.isApiInProgress = false;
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
          current.patientType = response[0].value;
          current.registrationType = response[1].value;
          current.genderData = response[2];
          current.cityData = response[3].value;
          resolve(undefined as void);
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
  public addPatientOnClick(content) {
    this.modalReference = this.commonMethod.OpenNgbModal(
      content,
      false,
      true,
      null,
      "lg",
      "centre-popup-custom"
    );
    this.modalReference.result.then(
      () => {
        console.log("When user closes");
      },
      () => {}
    );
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
}

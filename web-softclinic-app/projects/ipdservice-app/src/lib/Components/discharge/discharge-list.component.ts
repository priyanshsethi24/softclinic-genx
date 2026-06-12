import { DatePipe } from "@angular/common";
import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  MatSelectComponent,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { Discharge, SearchModel } from "../../models/discharge-model";
import { DirectAdmissionService } from "../../services/directadmission-service";
import { DischargeService } from "../../services/discharge-service";
import { SharedService } from "../../services/SharedService";
import { BedmasterService } from "../../services/bedmaster-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import moment from "moment";
@Component({
  selector: "ipd-discharge-list",
  templateUrl: "./discharge-list.component.html",
  styleUrls: ["./discharge-list.component.scss"],
})
export class DischargeListComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("hospital") public hospitalComponent: MatSelectComponent;
  @ViewChild("Doctor") public doctorComponent: MatSelectComponent;
  @ViewChild("Ward") public wardComponent: MatSelectComponent;
  @Input() tableListName: string = "Discharge-list";
  ganderdata: CommonDropdownModel[] = [];
  doctorData: CommonDropdownModel[] = [];
  wardData: CommonDropdownModel[] = [];
  patientData: any[] = [];
  gemderData: CommonDropdownModel[] = [];
  roomData: CommonDropdownModel[] = [];
  bedData: CommonDropdownModel[] = [];
  facilityData: CommonDropdownModel[] = [];
  employeePrefix: CommonDropdownModel[] = [];

  item: Discharge;
  modalReference: NgbModalRef;
  itemSearch: SearchModel = new SearchModel();
  directAdmissionData: any;
  selectedCodeId: string;
  selectedNameId: string;
  admissionstatusdata: CommonDropdownModel[] = [];
  public frmdt: string;
  public todt: string;
  public fid: string;
  public wid: string;
  public cid: string;
  private isApiInProgress: boolean = false;
  userid: string = "";

  formGroup = new FormGroup({
    facilityId: new FormControl(null),
    consultantId: new FormControl(null),
    wardId: new FormControl(null),
    fromDate: new FormControl(null),
    toDate: new FormControl(null),
  });

  constructor(
    private router: Router,
    private commonmethod: CommonMethod,
    public sharedservice: SharedService,
    public datepipe: DatePipe,
    private dischargeService: DischargeService,
    private directAdmissionService: DirectAdmissionService,
    private bedmasterService: BedmasterService,
    public translationService: ResourceTranslationService
  ) {}

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === 'A') {
      event.preventDefault();
      this.create();
    } else if (event.altKey && event.shiftKey && event.key.toUpperCase() === 'S') {
      event.preventDefault();
      this.searchDischarge(this.itemSearch);
    }
  }

  ngOnInit(): void {
    this.sharedservice.getfacilitylist("", "").then((response: any) => {
      this.hospitalComponent.setDataSource(response.value);
      this.facilityData = response.value;
    });

    this.sharedservice.geConsultingDoctorList().then((response: any) => {
      this.doctorComponent.setDataSource(response);
    });
    this.sharedservice
      .getLocationList("locationtypeId  eq 'WARD'", "")
      .then((response: any) => {
        this.wardComponent.setDataSource(response.value);
      });
    this.prepareDataSource();

    this.userid = this.commonmethod.getTokenValue("UserId");
    this.sharedservice.getuserpreferences(this.userid).then((response: any) => {
      if (response?.facilityId) {
        this.itemSearch.facilityId = response.facilityId;
        this.formGroup.controls["facilityId"].setValue(response.facilityId, {
          emitEvent: false,
        });
      }
    });
    this.directAdmissionService
      .fetch_Enum("AdmissionStatus")
      .then((response) => {
        this.admissionstatusdata = response;
      });
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();

          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId; //this.selectedFacilityId;

          filter.orderBy = filter.orderBy.trim();
          if (filter.orderBy == "code" || filter.orderBy == "crNumber") {
          } else {
            filter.orderBy = "dischargeDate";
            filter.direction = "desc";
          }

          this.dischargeService
            .getDischarges(
              filter,
              selectedId,
              "DISCHARGED",
              this.fid,
              this.wid,
              this.cid,
              this.frmdt,
              this.todt
            )
            .then((response: any) => {
              var pateintIds = response.body.map((x) => x.patientId);
              this.BindMasterData(pateintIds)
                .then(() => {
                  response.body.forEach((element: Discharge) => {
                    const doctorName = this.doctorData.find(
                      (x) => x.id === element.admittingConsultantId
                    );
                    if (doctorName) {
                      element.admittingConsultantName = doctorName.name;
                    }

                    const patientinfo = this.patientData.find(
                      (x) => x.id === element.patientId
                    );

                    const admissiondata = this.admissionstatusdata.find(
                      (x) => x.id === element.admissionStatus
                    );
                    if (admissiondata) {
                      element.admissionStatus = admissiondata.displayName;
                    }

                    if (patientinfo) {
                      // element.patientName = patientinfo.displayName;
                      element.crNumber = patientinfo.code;
                      const empprefix = this.employeePrefix.find(
                        (x) => x.id === patientinfo.patientprefixId
                      );

                      if (empprefix) {
                        element.prefixnName = empprefix.displayName;
                        element.patientName =
                          empprefix.displayName + " " + patientinfo.displayName;
                      }

                      // var dobDate = this.commonmethod.CalculateAgeGender(patientinfo.dob, patientinfo.gender);
                      // element.ageGenderCombine = dobDate;
                      const gandar = this.ganderdata.find(
                        (y) => y.id === patientinfo.gender
                      );
                      if (gandar) {
                        element.gender = this.commonmethod.CalculateAgeGender(
                          patientinfo.dob,
                          gandar.displayName
                        );
                      }
                    }
                    element.dateAdmission = this.datepipe.transform(
                      new Date(Date.parse(element.admissionDate)),
                      this.commonmethod.dateTimepipeFormat
                    );

                    element.dischargeDate = this.datepipe.transform(
                      new Date(Date.parse(element.dischargeDate)),
                      this.commonmethod.dateTimepipeFormat
                    );
                    const wardinfo = this.wardData.find(
                      (x) => x.id === element.wardId
                    );
                    if (wardinfo) {
                      element.wardName = wardinfo.displayName;
                    }

                    const bedinfo = this.bedData.find(
                      (x) => x.id === element.bedId
                    );
                    element.bedName = "";
                    if (bedinfo) {
                      element.bedName = bedinfo.displayName;
                    }

                    const roomInfo = this.roomData.find(
                      (x) => x.id === element.roomId
                    );
                    element.roomName = "";
                    if (roomInfo && roomInfo.displayName) {
                      element.roomName = roomInfo.displayName;
                    }
                    element.combineName =
                      element.wardName + " - " + element.bedName;
                    //element.combineName = element.wardName + ' - ' + element.roomName

                    if (element.dischargeDate == "0001-01-01T00:00:00") {
                      element.dischargeDate = "";
                    }

                    if (element.expectedLengthOfDays) {
                      var addDate = this.datepipe.transform(
                        element.admissionDate,
                        "dd-MM-yyyy"
                      );
                      element.edod = moment(addDate, "DD-MM-YYYY")
                        .add(element.expectedLengthOfDays, "days")
                        .format("DD/MM/YYYY");
                    } else {
                      element.edod = "";
                    }
                  });
                  SwalLoaderUtility.hideLoader();
                  this.isApiInProgress = false;
                  resolve(response);
                })
                .catch((reason) => {
                  SwalLoaderUtility.hideLoader();
                  this.isApiInProgress = false;
                  reject(reason);
                });
            })
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              reject(reason);
            });
        })
    );
  }

  private BindMasterData(pateintIds: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getfacilitylist("", ""),
        this.sharedservice.geConsultingDoctorList(),
        this.sharedservice.getLocationList("locationtypeId  eq 'WARD'", ""),
        this.sharedservice.getLocationList("locationtypeId  eq 'ROOM'", ""),
        this.sharedservice.getPatientListDistinct(pateintIds),
        this.sharedservice.fetch_Enum_From_PatientService("Gender"),
        this.sharedservice.fetctOdataPatientPrefix("", ""),
        this.bedmasterService.fetchOdata("", ""),
      ]).then(function (response: any) {
        current.facilityData = response[0].value;
        current.doctorData = response[1];
        current.wardData = response[2].value;
        current.roomData = response[3].value;
        current.patientData = response[4];
        current.ganderdata = response[5];
        current.employeePrefix = response[6].value;
        current.bedData = response[7].value;
        resolve();
      });
    });
  }

  // ngOnInit(): void {

  //   this.sharedservice.getfacilitylist("", "").then((response: any) => {
  //     this.hospitalComponent.setDataSource(response.value);
  //   });
  //   this.sharedservice.geConsultingDoctorList().then((response: any) => {
  //     this.doctorData = response;
  //   });
  //   this.sharedservice.getLocationList("locationtypeId  eq 'WARD'", "").then((response: any) => {
  //     this.wardData = response.value;
  //   });

  //   this.prepareDataSource();
  // }

  // private prepareDataSource() {
  //   this.tableComponent.bind((filter) =>
  //     new Promise((resolve, reject) => {
  //       const selectedId = ''; //this.selectedFacilityId;
  //       this.dischargeService
  //         .getDischarges(filter, selectedId)
  //         .then((response: any) => {
  //           var pateintIds = response.body.map(x => x.patientId);
  //           this.BindMasterData(pateintIds, response.admissionId)
  //             .then(() => {
  //               response.body.forEach((element: DischargeService) => {

  //                 console.log(this.directAdmissionData);
  //                 /*const doctorName = this.doctorData.find(
  //                   (x) => x.id === element.admittingConsultantId
  //                 );
  //                 if(doctorName) {
  //                   element.admittingConsultantName = doctorName.name;
  //                 }

  //                 const patientinfo = this.patientData.find(
  //                   (x) => x.id === element.patientId
  //                 );
  //                 if(patientinfo) {
  //                   element.patientName = patientinfo.displayName;
  //                   element.crNumber = patientinfo.code;
  //                   var dobDate = this.commonmethod.CalculateAgeGender(patientinfo.dob, patientinfo.gender);
  //                   element.ageGenderCombine = dobDate;
  //                 }
  //                 element.dateAdmission = this.datepipe.transform(new Date(Date.parse(element.admissionDate)), this.commonmethod.dateTimepipeFormat);

  //                 const wardinfo = this.wardData.find(
  //                   (x) => x.id === element.wardId
  //                 );
  //                 if(wardinfo) {
  //                   element.wardName = wardinfo.displayName;
  //                 }

  //                 const roomInfo = this.roomData.find(
  //                   (x) => x.id === element.roomId
  //                 );
  //                 element.roomName = '';
  //                 if(roomInfo && roomInfo.displayName) {
  //                   element.roomName = roomInfo.displayName;
  //                 }
  //                 element.combineName = element.wardName + ' - ' + element.roomName

  //                 if(element.dischargeDate == '0001-01-01T00:00:00') {
  //                   element.dischargeDate = '';
  //                 }*/

  //               });
  //               resolve(response);
  //             })
  //             .catch((reason) => {
  //               reject(reason);
  //             });
  //         })
  //         .catch((reason) => {
  //           reject(reason);
  //         });
  //     })
  //   );
  // }

  // private BindMasterData(pateintIds: string[], admissionId: string): Promise<void> {
  //   return new Promise((resolve, reject) => {
  //     let current = this;
  //     Promise.all<CommonDropdownModel[]>([
  //       this.sharedservice.getfacilitylist("", ""),
  //       this.sharedservice.geConsultingDoctorList(),
  //       this.sharedservice.getLocationList("locationtypeId  eq 'WARD'", ""),
  //       this.sharedservice.getLocationList("locationtypeId  eq 'ROOM'", ""),
  //       this.sharedservice.getPatientListDistinct(pateintIds),
  //       //this.directAdmissionService.getDirectAdmissionById(admissionId),
  //     ]).then(function (response: any) {
  //       current.facilityData = response[0].value;
  //       current.doctorData = response[1];
  //       current.wardData = response[2].value;
  //       current.roomData = response[3].value;
  //       current.patientData = response[4];
  //       //current.directAdmissionData = response[5];
  //       resolve();
  //     });
  //   });
  // }

  public actionColumns: TableActionColumn[] = [
    // {
    //   icon: "",
    //   title: "Common.View",
    //   click: (row: any) => {

    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return false;
    //   },
    // },
    {
      icon: "edit",
      title: "AdmissionList.EditDischarge",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    // {
    //   icon: "",
    //   title: "PatientDischarge.SendReminderLab",
    //   click: (row: any) => {

    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return false;
    //   },
    // },
    // {
    //   icon: "",
    //   title: "PatientDischarge.SendReminderBilling",
    //   click: (row: any) => {

    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return false;
    //   },
    // },
    // {
    //   icon: "",
    //   title: "PatientDischarge.SendReminderAdmin",
    //   click: (row: any) => {

    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return false;
    //   },
    // },
    // {
    //   icon: "",
    //   title: "PatientDischarge.ScheduleFollowup",
    //   click: (row: any) => {

    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return false;
    //   },
    // },
    // {
    //   icon: "",
    //   title: "PatientDischarge.PrintDischarge",
    //   click: (row: any) => {

    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return false;
    //   },
    // }
    /*{
      icon: "delete",
      title: "Common.Delete",
      click: (row: any) => {
        this.deleteItem(row.id);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return false;
      },
    }*/
  ];

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    /*if(event.columnName === 'bedSpecificationType') {
      if (selectedColumn)
        this.selectedNameId = selectedColumn.id;
      else
        this.selectedNameId = '';
    }*/
    this.tableComponent.refresh();
  }

  create() {
    this.router.navigate(["ipdservice/discharge/create"]);
  }

  redirectToEdit(row) {
    this.router.navigate(["ipdservice/discharge/edit", row.id]);
  }

  deleteItem(id: string) {}

  onFacilitySelection(event) {
    this.itemSearch.facilityId = event;
    this.formGroup.controls["facilityId"].setValue(event, { emitEvent: false });
  }

  selecAdmittingDoctor(id) {
    this.itemSearch.consultantId = id;
    this.formGroup.controls["consultantId"].setValue(id, { emitEvent: false });
  }
  selectCondition(event: any) {
    if (event != null && typeof event === "object" && "text" in event) {
      this.itemSearch[event.text] = event.value;
      if (event.text === "wardId") {
        this.formGroup.controls["wardId"].setValue(event.value, { emitEvent: false });
      }
    } else {
      this.itemSearch.wardId = event;
      this.formGroup.controls["wardId"].setValue(event, { emitEvent: false });
    }
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "FromDate") this.itemSearch.fromDate = datevalue;
    else if (fieldName === "ToDate") {
      this.itemSearch.toDate = datevalue;
    }
  }

  // clear() {
  //   var clearText = this.translationService.translate("Common.AreYouSureYouWantToClear");
  //   Swal.fire({
  //     title: 'Warning',
  //     text: clearText,
  //     icon: 'question',
  //     cancelButtonText: "<label>Cancel</label>",
  //     showCancelButton: true,
  //     confirmButtonColor: '#d33',
  //     cancelButtonColor: '#3085d6',
  //     confirmButtonText: "Ok",
  //   }).then((result) => {
  //     if(result.value) {
  //       this.clearAll();
  //     }
  //   });
  // }

  clearAll() {
    this.itemSearch = new SearchModel();
    this.itemSearch["wardId"] = "";
    this.fid = "";
    this.wid = "";
    this.cid = "";
    this.todt = "";
    this.frmdt = "";
    this.tableComponent.refresh();
    this.tableComponent.refresh();
  }

  searchDischarge(event) {
    this.fid = event.facilityId;
    this.wid = event.wardId;
    this.cid = event.consultantId;
    this.todt = event.toDate;
    this.frmdt = event.fromDate;
    this.tableComponent.refresh();
  }
}

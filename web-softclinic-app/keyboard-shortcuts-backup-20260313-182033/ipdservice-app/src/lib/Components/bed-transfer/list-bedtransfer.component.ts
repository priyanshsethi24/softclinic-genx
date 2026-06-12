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
  Filter,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import {
  BedtransferModel,
  SearchTransferModel,
} from "../../models/bedtransfer-model";
import { BedtransferService } from "../../services/bedtransfer-service";
import { DirectAdmissionService } from "../../services/directadmission-service";
import { SharedService } from "../../services/SharedService";
import { PatregiModel } from "patient-service-app";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "ipd-list-bedtransfer",
  templateUrl: "./list-bedtransfer.component.html",
  styleUrls: ["./list-bedtransfer.component.css"],
})
export class ListBedtransferComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("hospital") public hospitalComponent: MatSelectComponent;
  modalReference: NgbModalRef;
  item: BedtransferModel;
  itemSearch: SearchTransferModel = new SearchTransferModel();
  formGroup = new FormGroup({
    facilityId: new FormControl(null),
    transferType: new FormControl(null),
    requestStatus: new FormControl(null),
    admissionNo: new FormControl(null),
  });

  facilityId: String;
  transferType: string;
  requestStatus: string;
  admissionNo: string;
  transferData: CommonDropdownModel[] = [];
  statusData: CommonDropdownModel[] = [];
  doctorData: any;
  admissionData: any;
  patientData: any;
  genderData: any;
  patregiModel: PatregiModel = new PatregiModel();
  isVisibilitySelectPatient: boolean = false;
  text = "bedtransfer";
  isDisableDisabled: boolean = false;
  IsVisibilityVisit: boolean = false;
  pateintIds: any;
  patientType: string = "IPD";
  private isApiInProgress: boolean = false;
  @Input() tableListName: string = "Bed-Transfer-list";
  constructor(
    public commonmethod: CommonMethod,
    private router: Router,
    public datepipe: DatePipe,
    private formValidationService: FormValidationService,
    private directAdmissionService: DirectAdmissionService,
    public translationService: ResourceTranslationService,
    public bedtransferService: BedtransferService,
    private sharedService: SharedService
  ) {}

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'a') {
      event.preventDefault();
      event.stopPropagation();
      this.create();
    } else if (event.altKey && event.shiftKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      event.stopPropagation();
      this.searchTransfer(this.itemSearch);
    } else if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'c') {
      event.preventDefault();
      event.stopPropagation();
      this.clearAll();
    } else if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'f') {
      event.preventDefault();
      event.stopPropagation();
      setTimeout(() => {
        const searchInput = document.querySelector('psa-patientinfo-search input[type="search"]') as HTMLInputElement ||
                           document.querySelector('psa-patientinfo-search input[type="text"]') as HTMLInputElement ||
                           document.querySelector('input[type="search"]') as HTMLInputElement;
        if (searchInput) {
          const currentValue = searchInput.value;
          searchInput.value = '';
          searchInput.focus();
          if (currentValue) {
            searchInput.value = currentValue;
            searchInput.select();
          }
        }
      }, 100);
    }
  }

  ngOnInit(): void {
    this.BindMaster();
    this.prepareDataSource();
  }

  prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();

          const selectedId = "";
          this.bedtransferService
            .getBedTransfers(filter, selectedId)
            .then((response: any) => {
              var admissionIds = response.body.map((x) => x.admissionId);
              if (!this.pateintIds) {
                this.pateintIds = response.body.map((x) => x.patientId);
              }

              this.BindMasterData(admissionIds, this.pateintIds)
                .then(() => {
                  response.body.forEach((element: BedtransferModel) => {
                    const admissionInfo = this.admissionData.find(
                      (x) => x.id === element.admissionId
                    );

                    if (admissionInfo) {
                      element.admissionNo = admissionInfo.code;
                      if (
                        this.doctorData != null ||
                        this.doctorData != undefined
                      ) {
                        const doctorName = this.doctorData.find(
                          (x) => x.id === admissionInfo.admittingConsultantId
                        );
                        if (doctorName) {
                          element.addmittingConsultantName =
                            doctorName.displayName;
                        }
                      }
                    }

                    element.requestedDate = element.requestedDate.split("T")[0];
                    element.requestedTime = element.requestedTime;

                    element.requestedDateTime = this.datepipe.transform(
                      new Date(
                        `${element.requestedDate}T${element.requestedTime}`
                      ),
                      "dd/MM/yyyy hh:mm a"
                    );

                    const patientinfo = this.patientData.find(
                      (x) => x.id === element.patientId
                    );
                    if (patientinfo) {
                      element.patientName = patientinfo.displayName;
                      element.motherCrNo = patientinfo.code;
                    }

                    if (
                      this.genderData != null ||
                      this.genderData != undefined
                    ) {
                      const gandar = this.genderData.find(
                        (y) => y.id === patientinfo.gender
                      );
                      if (gandar) {
                        element.ageGender =
                          this.commonmethod.CalculateAgeGender(
                            patientinfo.dob,
                            gandar.displayName
                          );
                      }
                    }

                    if (
                      this.transferData != null ||
                      this.transferData != undefined
                    ) {
                      const transfertype = this.transferData.find(
                        (x) => x.id === element.transferType
                      );
                      if (transfertype) {
                        element.transferTypeName = transfertype.displayName;
                      }
                    }

                    if (
                      this.statusData != null ||
                      this.statusData != undefined
                    ) {
                      const requestedstatus = this.statusData.find(
                        (x) => x.id === element.transferStatus
                      );
                      if (requestedstatus) {
                        element.transferStatusName =
                          requestedstatus.displayName;
                      }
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

  private BindMasterData(
    admissionIds: string[],
    pateintIds: string[]
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.directAdmissionService.fetchOdata(
          "id in (" + admissionIds + ")",
          "*"
        ),
        this.sharedService.getPatientListDistinct(pateintIds),
      ]).then(function (response: any) {
        current.admissionData = response[0].value;
        current.patientData = response[1];
        resolve();
      });
    });
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "BedTransfer.Confirmed",
      click: (row: any) => {
        this.confirmRequest(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.transferStatus == "DECLINE" ||
          row.transferStatus == "CONFIRMED"
        ) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "edit",
      title: "BedTransfer.Decline",
      click: (row: any) => {
        this.declineRequest(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.transferStatus == "DECLINE" ||
          row.transferStatus == "CONFIRMED"
        ) {
          return false;
        } else {
          return true;
        }
      },
    },
  ];

  confirmRequest(row) {
    row.transferStatus = "CONFIRMED";
    this.bedtransferService.update(row);
    this.formValidationService.showSuccessToast(
      this.translationService.translate("Common.UpdateMsg")
    );
    this.prepareDataSource();
    this.tableComponent.refresh();
  }

  declineRequest(row) {
    this.item = new BedtransferModel();
    this.item = row;
    this.item.id = row.id;
    this.item.transferStatus = "DECLINE";
    this.Modalpopup();
  }

  private BindMaster(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getfacilitylist("", ""),
        this.sharedService.fetch_Enum_Operationstatus("BedTransferType"),
        this.sharedService.fetch_Enum_Operationstatus("BedRequestStatus"),
        this.sharedService.geConsultingDoctorList(),
        this.sharedService.fetch_Enum_From_PatientService("Gender"),
      ]).then(function (response) {
        //current.hospitalComponent.setDataSource(response[0].value);
        current.transferData = response[1];
        current.statusData = response[2];
        current.doctorData = response[3];
        current.genderData = response[4];
        resolve();
      });
    });
  }

  create() {
    this.item = new BedtransferModel();
    this.Modalpopup();
  }
  CallBackGetPatientId(event) {
    this.pateintIds = event;
  }

  redirectToEdit(row: BedtransferModel) {
    this.item = new BedtransferModel();
    this.item.id = row.id;
    this.Modalpopup();
  }

  Modalpopup() {
    this.modalReference = this.commonmethod.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => {},
      (resolve) => {}
    );
  }

  OnModalContentClose() {
    this.modalReference.close();
    this.tableComponent.refresh();
  }

  searchTransfer(event) {
    console.log("new");
    // this.facilityId = event.facilityId;
    // this.transferType = event.transferType;
    // this.requestStatus = event.requestStatus
    // this.admissionNo = event.admissionNo;
    // this.tableComponent.refresh();
    this.prepareDataSource();
    this.tableComponent.refresh();
    // const selectedId = '';
    // var filter = new Filter();
    // filter.page = 1;
    // filter.perPage = this.tableComponent.totalCount;
    // this.tableComponent.bind((filter) =>
    //   new Promise((resolve, reject) => {
    //     this.bedtransferService.getBedTransfers(filter, selectedId)
    //       .then((response: any) => {

    //         var admissionIds = response.body.map(x => x.admissionId);
    //         this.BindMasterData(admissionIds, this.pateintIds)
    //           .then(() => {
    //             response.body.forEach((element: BedtransferModel) => {

    //               const admissionInfo = this.admissionData.find(
    //                 (x) => x.id === element.admissionId
    //               );

    //               if(admissionInfo) {
    //                 element.admissionNo = admissionInfo.code;
    //                 const doctorName = this.doctorData.find(
    //                   (x) => x.id === admissionInfo.admittingConsultantId
    //                 );
    //                 if(doctorName) {
    //                   element.addmittingConsultantName = doctorName.displayName;
    //                 }
    //               }

    //               element.requestedDateTime = this.datepipe.transform(new Date(Date.parse(element.requestedDate)), this.commonmethod.dateTimepipeFormat);

    //               const patientinfo = this.patientData.find(
    //                 (x) => x.id === element.patientId
    //               );
    //               if(patientinfo) {
    //                 element.patientName = patientinfo.displayName;
    //                 element.motherCrNo = patientinfo.code;
    //               }

    //               const gandar = this.genderData.find(
    //                 (y) => y.id === patientinfo.gender
    //               );
    //               if(gandar) {
    //                 element.ageGender = this.commonmethod.CalculateAgeGender(patientinfo.dob, gandar.displayName);
    //               }

    //               const transfertype = this.transferData.find(
    //                 (x) => x.id === element.transferType
    //               );
    //               if(transfertype) {
    //                 element.transferTypeName = transfertype.displayName;
    //               }

    //               const requestedstatus = this.statusData.find(
    //                 (x) => x.id === element.transferStatus
    //               );
    //               if(requestedstatus) {
    //                 element.transferStatusName = requestedstatus.displayName;
    //               }

    //             });
    //             resolve(response);
    //           })
    //           .catch((reason) => {
    //             reject(reason);
    //           });
    //       })
    //       .catch((reason) => {
    //         reject(reason);
    //       });
    //   })
    // );
  }

  clearAll() {
    this.itemSearch = new SearchTransferModel();
    var emptydata = [];
    this.facilityId = "";
    this.transferType = "";
    this.requestStatus = "";
    this.admissionNo = "";
    this.tableComponent.refresh();
  }

  onFacilitySelection(event) {
    this.itemSearch.facilityId = event;
  }

  onTransferSelect(event) {
    this.itemSearch.transferType = event;
  }
}

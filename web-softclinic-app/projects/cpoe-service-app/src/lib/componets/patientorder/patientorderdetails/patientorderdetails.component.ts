import {
  Component,
  Input,
  OnInit,
  Output,
  ViewChild,
  EventEmitter,
  TemplateRef,
} from "@angular/core";
import {
  SCTableComponent,
  DataSource,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonDropdownModel,
  FormValidationService,
  ResourceTranslationService,
  CommonMethod,
  OrdermasterModel,
  LabordersModel,
  OrderdetailModel,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { RejectedResponse } from "pck-api";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import {
  displayGridData,
  OrderViewerTreeData,
} from "../../../models/ordermaster-model";

import { MedicationdetailsModel } from "../../../models/medicationdetails-model";
import { ConsumableOrderModel } from "../../../models/consumable-order-model";
import { PatientorderService } from "../../../services/patientorder-service";
import { DoctorfavouriteService } from "../../../services/doctorfavourite-service";
import { SharedService } from "../../../services/shared.service";
import { DoctorfavouriteModel } from "../../../models/doctorfavourite-model";
import { MedicationOrdersComponent } from "../medication-orders/medication-orders.component";
import { DefaultTemplateModel } from "../../../models/Default-tamplate-model";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { MedicationtamplateService } from "../../../services/medicationtamplate-service";
import { observable } from "rxjs";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { PatientConsultationSoapNotesModel } from "../../../models/patient-consultation-soap-notes-model";

@Component({
  selector: "cpoe-patientorderdetails",
  templateUrl: "./patientorderdetails.component.html",
  styleUrls: ["./patientorderdetails.component.scss"],
})
export class PatientorderdetailsComponent implements OnInit {
  @Input() patientOrderDetailsData: OrdermasterModel;
  @Input() item: OrdermasterModel = new OrdermasterModel();
  @Input() inputModuleName: string = "";
  @Input() isPopup: boolean = false;
  @Output() onCancelPopupClick = new EventEmitter<any>();
  @Input() soapNoteData: PatientConsultationSoapNotesModel;
  @Input() tableListName: string = "Patient-Order-Details-list";
  labOrderchildlist: OrdermasterModel[] = [];
  childOrderchildlist: OrdermasterModel[] = [];
  Orderchildlist: displayGridData[] = [];
  items: DefaultTemplateModel = new DefaultTemplateModel();
  formGroup = new FormGroup({
    Name: new FormControl("", Validators.required),
  });

  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  datasource = new MatTableDataSource<displayGridData>([]);
  @ViewChild("ModelContactOpen", { static: true })
  modalOpenContant: TemplateRef<any>;

  @Output() onEditRow = new EventEmitter<any>();
  @Output() onDeleteRow = new EventEmitter<any>();
  @Output() onSetFavouriteRecord = new EventEmitter<any>();
  @Output() closeModal = new EventEmitter<any>();

  openContant: NgbModalRef;
  labmoduleList: CommonDropdownModel[] = [];
  drugmoduleList: CommonDropdownModel[] = [];
  ConsumablemoduleList: CommonDropdownModel[] = [];
  otherServicesList: CommonDropdownModel[] = [];

  labordermodel: LabordersModel = new LabordersModel();
  medicationordermodel: MedicationdetailsModel = new MedicationdetailsModel();
  consumableOrdermodel: ConsumableOrderModel = new ConsumableOrderModel();

  labdata: OrderViewerTreeData[] = [];
  medicationdata: OrderViewerTreeData[] = [];
  maxTableHeight: string = "";
  @Input() IsamountAppear: boolean = false;

  get isOtherOrder(): boolean {
    return this.IsamountAppear && this.inputModuleName.toLowerCase() === 'other order';
  }

  medicationCount = 0;
  labCount = 0;
  consumableCount = 0;
  radiologyCount = 0;

  constructor(
    private patientorderService: PatientorderService,
    private doctorfavouriteService: DoctorfavouriteService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private sharedservice: SharedService,
    public common: CommonMethod
  ) { }

  ngOnInit() {
    this.prepareDataSourceChange();
    if (this.inputModuleName === "cpoe") {
      this.maxTableHeight = "320px";
    } else {
      this.maxTableHeight = "170px";
    }
    console.log(this.item);
    if (
      !this.patientOrderDetailsData &&
      this.soapNoteData.appointmentId &&
      this.soapNoteData.patientId
    ) {
      this.refreshOrderDetailtablePopup();
    } else {
      if (this.isPopup) {
        this.refreshOrderDetailtablePopup();
      }
    }
    this.formGroup.get("Name").setValidators([Validators.required]);
  }

  private prepareDataSourceChange() {
    this.labOrderchildlist = [];
    this.childOrderchildlist = [];

    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.medicationCount = 0;
          this.labCount = 0;
          this.consumableCount = 0;
          this.radiologyCount = 0;
          if (
            this.patientOrderDetailsData &&
            this.patientOrderDetailsData.orderdetails &&
            this.patientOrderDetailsData.orderdetails.length > 0
          ) {
            /* For grid display By module wise */
            var orderDetails;
            if (this.inputModuleName.toLowerCase() == "medication order") {
              orderDetails = this.patientOrderDetailsData.orderdetails.filter(
                (x) => x.moduleName == "Drugs" || x.moduleName == "IV Fluids"
              );
            } else if (this.inputModuleName.toLowerCase() == "other order") {
              orderDetails = this.patientOrderDetailsData.orderdetails.filter(
                (z) => z.moduleName != "Drugs" && z.moduleName != "IV Fluids"
              );
              // orderDetails.push(this.patientOrderDetailsData.orderdetails.filter(z => z.moduleName != "IV Fluids"));
            } else {
              orderDetails = this.patientOrderDetailsData.orderdetails;
            }
            var moduleIds = orderDetails
              ? orderDetails.map((k) => k.moduleId)
              : "00000000-0000-0000-0000-000000000000";
            if (moduleIds.length == 0) {
              moduleIds = "00000000-0000-0000-0000-000000000000";
            }
            this.bindMedicationData(moduleIds).then(() => {
              orderDetails.forEach((childelement: OrderdetailModel) => {
                const element = this.patientOrderDetailsData;
                // const childelement = element.orderdetails[child];

                let orderdetail = new OrderdetailModel();
                orderdetail.id = childelement.id;
                orderdetail.orderId = childelement.orderId;
                orderdetail.moduleName = childelement.moduleName;
                orderdetail.moduleId = childelement.moduleId;
                orderdetail.otherDetail = childelement.otherDetail;
                orderdetail.taperingDose = childelement.taperingDose;
                // if (orderdetail.id)
                //   this.item.orderdetails.push(orderdetail);

                if (childelement.moduleName == "laboratory") {
                  this.labordermodel = JSON.parse(childelement.otherDetail);
                  //  element.detail = this.labordermodel.specialInstruction;
                  element.detail = this.labordermodel.serviceOrderDetails;
                  element.orderAmount = this.labordermodel.totalPrice;
                  const labName = this.labmoduleList.find(
                    (x) => x.id === childelement.moduleId
                  );
                  if (labName) {
                    element.moduleName = labName.name;
                  }
                  this.labCount++;
                  let objdisplay = new displayGridData();
                  objdisplay.id = childelement.id;
                  objdisplay.srNo = childelement.srNo ? childelement.srNo : 0;
                  objdisplay.mainmoduleName = childelement.moduleName;
                  objdisplay.otherDetail = childelement.otherDetail;
                  objdisplay.taperingDose = childelement.taperingDose;
                  objdisplay.detail = element.detail;
                  objdisplay.orderAmount = element.orderAmount;
                  objdisplay.moduleName = element.moduleName;
                  objdisplay.orderStatus = element.orderStatus;
                  objdisplay.moduleId = childelement.moduleId;
                  objdisplay.doctorId = element.doctorId;
                  if (this.Orderchildlist && this.Orderchildlist.length > 0) {
                    if (objdisplay.moduleName) {
                      const found = this.Orderchildlist.find(
                        (x) => x.moduleName == objdisplay.moduleName
                      );
                      if (!found) {
                        this.Orderchildlist.push(objdisplay);
                      }
                    }
                  } else {
                    this.Orderchildlist.push(objdisplay);
                  }
                  // this.Orderchildlist.push(objdisplay);
                } else if (
                  childelement.moduleName == "Drugs" ||
                  childelement.moduleName == "IV Fluids"
                ) {
                  this.medicationordermodel = JSON.parse(
                    childelement.otherDetail
                  );
                  element.detail = this.medicationordermodel.freeTextSig;
                  var moduleId = childelement.moduleId
                    ? childelement.moduleId
                    : undefined;
                  const drugName = this.drugmoduleList.find(
                    (x) => x.id === childelement.moduleId
                  );
                  if (drugName) {
                    element.moduleName = drugName.name;
                  }
                  // });
                  let objdisplay = new displayGridData();
                  objdisplay.id = childelement.id;
                  objdisplay.srNo = childelement.srNo ? childelement.srNo : 0;
                  objdisplay.detail = element.detail;
                  objdisplay.mainmoduleName = childelement.moduleName;
                  objdisplay.moduleName = element.moduleName;
                  objdisplay.orderStatus = element.orderStatus;
                  objdisplay.otherDetail = childelement.otherDetail;
                  objdisplay.taperingDose = childelement.taperingDose;
                  objdisplay.moduleId = childelement.moduleId;
                  objdisplay.doctorId = element.doctorId;
                  if (this.Orderchildlist && this.Orderchildlist.length > 0) {
                    // if(objdisplay.detail) {
                    const found = this.Orderchildlist.find(
                      (x) => x.moduleName == objdisplay.moduleName
                    );
                    if (!found) {
                      this.Orderchildlist.push(objdisplay);
                      // }
                    }
                  } else {
                    this.Orderchildlist.push(objdisplay);
                  }
                  // this.Orderchildlist.push(objdisplay);
                  this.medicationCount++;
                } else if (childelement.moduleName == "Consumable") {
                  this.consumableOrdermodel = JSON.parse(
                    childelement.otherDetail
                  );
                  element.detail = null;
                  const consumableName = this.ConsumablemoduleList.find(
                    (x) => x.id === childelement.moduleId
                  );
                  if (consumableName) {
                    element.moduleName = consumableName.name;
                  }
                  this.consumableCount++;
                  let objdisplay = new displayGridData();
                  objdisplay.id = childelement.id;
                  objdisplay.srNo = childelement.srNo ? childelement.srNo : 0;
                  objdisplay.mainmoduleName = childelement.moduleName;
                  objdisplay.otherDetail = childelement.otherDetail;
                  objdisplay.taperingDose = childelement.taperingDose;
                  objdisplay.detail = element.detail;
                  objdisplay.moduleName = element.moduleName;
                  objdisplay.orderStatus = element.orderStatus;
                  objdisplay.moduleId = childelement.moduleId;
                  objdisplay.doctorId = element.doctorId;
                  if (this.Orderchildlist && this.Orderchildlist.length > 0) {
                    if (objdisplay.moduleName) {
                      const found = this.Orderchildlist.find(
                        (x) => x.moduleName == objdisplay.moduleName
                      );
                      if (!found) {
                        this.Orderchildlist.push(objdisplay);
                      }
                    }
                  } else {
                    this.Orderchildlist.push(objdisplay);
                  }
                  // this.Orderchildlist.push(objdisplay);
                } else if (childelement.moduleName == "otherServices") {
                  element.detail = null;
                  const otherServiceName = this.otherServicesList.find(
                    (x) => x.id === childelement.moduleId
                  );
                  if (otherServiceName) {
                    element.moduleName = otherServiceName.name;
                  } else {
                    element.moduleName = "";
                  }
                  this.consumableCount++;
                  let objdisplay = new displayGridData();
                  objdisplay.id = childelement.id;
                  objdisplay.srNo = childelement.srNo ? childelement.srNo : 0;
                  objdisplay.mainmoduleName = childelement.moduleName;
                  objdisplay.otherDetail = childelement.otherDetail;
                  objdisplay.taperingDose = childelement.taperingDose;
                  objdisplay.detail = element.detail;
                  objdisplay.moduleName = element.moduleName;
                  objdisplay.orderStatus = element.orderStatus;
                  objdisplay.moduleId = childelement.moduleId;
                  objdisplay.doctorId = element.doctorId;
                  if (this.Orderchildlist && this.Orderchildlist.length > 0) {
                    if (objdisplay.moduleName) {
                      const found = this.Orderchildlist.find(
                        (x) => x.moduleName == objdisplay.moduleName
                      );
                      if (!found) {
                        this.Orderchildlist.push(objdisplay);
                      }
                    }
                  } else {
                    this.Orderchildlist.push(objdisplay);
                  }
                  // this.Orderchildlist.push(objdisplay);
                }
              });
              var sortedData = this.Orderchildlist.sort((n1, n2) => {
                if (n1.srNo > n2.srNo) {
                  return 1;
                }
                if (n1.srNo < n2.srNo) {
                  return -1;
                }
                return 0;
              });
              resolve(sortedData);

              if (this.isOtherOrder) {
                this.tableComponent.bindFooterRow(
                  () =>
                    new Promise((resolve) => {
                      var totldata = this.tableComponent.dataSource.data;
                      var totalAmount = 0;
                      for (var i = 0; i < totldata.length; i++) {
                        totalAmount += parseFloat(totldata[i].orderAmount) || 0;
                      }
                      var footerRow: any = {};
                      footerRow['detail'] = 'Total Amount : ';
                      footerRow['orderAmount'] = totalAmount;
                      resolve(footerRow);
                    })
                );
              }
            });
          } else resolve(this.Orderchildlist);
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.ConsumablemoduleList ||
        current.ConsumablemoduleList.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getConsumableFilterList(
            "(itemtype eq 'MEDICALCONSUMABLES' or itemtype eq 'SURGICALCONSUMABLES')",
            ""
          ),
          this.sharedservice.getServicelist(
            "ServiceGroupId ne 27cae7f0-1ff0-4a07-9c9b-cbf0c8a73bb2 and ServiceGroupId ne b5f38102-e2fb-4563-8476-c8f227c7cac5",
            "id,Code,name,displayName",
            false
          ),
        ]).then(function (response: any) {
          current.ConsumablemoduleList = response[0].value;
          current.otherServicesList = response[1].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "LabOrderdetails.OrderItem",
      name: "moduleName",
      orderBy: "moduleName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "statusString",
      orderBy: "status",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "LabOrderdetails.OrderDetail",
      name: "detail",
      orderBy: "detail",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "InsuranceApplication.Amount",
      name: "orderAmount",
      orderBy: "orderAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      //title: "Edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.mainmoduleName == "otherServices") {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "delete",
      title: "Remove",
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.orderStatus == "Signed") {
          return false;
        } else {
          return true;
        }
      },
    },
    // {
    //   icon: "favorite",
    //   title: "Favourite Item",
    //   click: (row: any) => {
    //     this.saveFavItem(row);
    //   },
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
  ];

  public popupactionColumns: TableActionColumn[] = [
    {
      icon: "delete",
      title: "Remove",
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.orderStatus == "Signed") {
          return false;
        } else {
          return true;
        }
      },
    },
  ];

  async GetIsAmountAppear() {
    const response =
      await this.sharedservice.OutpatientConfigurationsfetchOdata(
        "facilityId eq " + this.item.facilityId + "",
        "*",
      );

    const amountAppearInOtherOrderConfigurationDetails = response?.value.find(
      (x) => x.facilityId === this.item.facilityId,
    )?.amountAppearInOtherOrder;
    this.IsamountAppear = amountAppearInOtherOrderConfigurationDetails;
  }

  saveFavItem(row: displayGridData) {
    let objDocfav = new DoctorfavouriteModel();
    objDocfav.doctorId = row.doctorId;
    objDocfav.moduleId = row.moduleId;
    objDocfav.itemDetail = row.otherDetail;
    objDocfav.moduleName = row.mainmoduleName;

    this.doctorfavouriteService.create(objDocfav).then(
      (response) => {
        console.log(response);
        this.formValidationService.showSuccessToast(
          this.translationService.translate("PatientOrder.SetAsDoctorFavourite")
        );
        this.onSetFavouriteRecord.emit();
      },
      (rejected: RejectedResponse) => {
        if (rejected.errors[0].message == "Common.CodeExist") {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "PatientOrder.DuplicateDoctorFavouriteItem"
            )
          );
        }
      }
    );
  }

  redirectToEdit(row: displayGridData) {
    this.onEditRow.emit(row);
  }

  deleteItem(row: displayGridData) {
    var deleteText = this.translationService.translate(
      "Common.YouWantToDelete"
    );
    var resultText = this.translationService.translate("Swal.deleteresultText");
    var resultMsg = this.translationService.translate("Swal.deleteresultMsg");
    Swal.fire({
      title: "Warning",
      text: deleteText,
      icon: "question",
      cancelButtonText: "<label>Cancel</label>",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ok",
    }).then((result) => {
      if (result.value) {
        this.onDeleteRow.emit(row);
        // Swal.fire(
        //   resultText,
        //   resultMsg,
        //   'success'
        // );
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Swal.deleteresultMsg")
        );
      }
    });
  }
  savetemplate() {
    this.formGroup.markAllAsTouched();
    if (this.formGroup.invalid) {
      return;
    }
    this.items.status = "ACTIVE";
    this.items.code = "Auto genereted";
    this.items.moduleName = this.inputModuleName;
    this.items.templateData = JSON.stringify(this.patientOrderDetailsData);
    this.sharedservice.saveTemplate(this.items).then(
      (response) => {
        console.log(response);
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        this.popupclose();
      },

      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
  }

  Modalpopup() {
    this.openContant = this.common.OpenNgbModal(
      this.modalOpenContant,
      false,
      true,
      null,
      "lg order-Detail-popup-section",
      "modal-fullscreen appointment-custom"
    );
    // this.refreshOrderDetailTablePopup();
    this.openContant.result.then(
      () => { },
      (resolve) => { }
    );
  }
  onBackClick() {
    this.backToList();
  }
  popupclose() {
    this.onCancelPopupClick.emit();
  }
  // backToList() {
  //   this.closeModal.emit();
  // }
  backToList() {
    this.openContant.close();
  }

  refreshOrderDetailtablePopup() {
    this.patientorderService
      .getOrderByPatientIdVisitNumber(
        this.soapNoteData.patientId,
        this.soapNoteData.appointmentId,
        "Pending"
      )
      .then((response) => {
        if (response) {
          this.patientOrderDetailsData = response;
          this.tableComponent.refresh();
        }
      });
  }

  bindMedicationData(moduleIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getDrugList(
          "id in(" + moduleIds + ")",
          "id,name,displayName"
        ),
        this.sharedservice.getInvestigationList(
          "id in( " + moduleIds + ")",
          ""
        ),
        this.sharedservice.getConsumableFilterList(
          "(id in( " +
          moduleIds +
          ") and itemtype eq 'MEDICALCONSUMABLES' or itemtype eq 'SURGICALCONSUMABLES')",
          ""
        ),
        this.sharedservice.getServicelist(
          "id in( " +
          moduleIds +
          ") and ServiceGroupId ne 27cae7f0-1ff0-4a07-9c9b-cbf0c8a73bb2 and ServiceGroupId ne b5f38102-e2fb-4563-8476-c8f227c7cac5",
          "id,Code,name,displayName,ServiceGroupId",
          false
        ),
      ]).then(function (response: any) {
        current.drugmoduleList = response[0].value;
        current.labmoduleList = response[1].value;
        current.ConsumablemoduleList = response[2].value;
        current.otherServicesList = response[3].value;
        resolve();
      });
    });
  }
  onTextValueChange(field) {
    this.items[field.text] = field.value;
  }
}

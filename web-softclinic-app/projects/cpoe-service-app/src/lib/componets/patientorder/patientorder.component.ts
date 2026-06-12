import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { CommonDropdownModel, CommonMethod, FormValidationService, LabordersModel, OrderdetailModel, OrdermasterModel, PreviewService, ResourceTranslationService } from 'pck-general-components';
import { displayGridData, OrderViewerTreeData } from '../../models/ordermaster-model';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { DomSanitizer } from '@angular/platform-browser';
import { OrderviewmasterComponent } from './orderviewmaster/orderviewmaster.component';
import { DatePipe } from '@angular/common';
import { PreviousPatientOrdersComponent } from './previous-patient-orders/previous-patient-orders.component';
import { PatientinfoSearchComponent } from 'patient-service-app';
import { PatientOrderPrintComponent } from './patient-order-print/patient-order-print.component';
import { OrderItemDetailComponent } from './order-item-detail/order-item-detail.component';
import { RejectedResponse } from 'pck-api';
import { PatientorderService } from '../../services/patientorder-service';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { MedicationdetailsModel } from '../../models/medicationdetails-model';
import { ConsumableOrderModel } from '../../models/consumable-order-model';
import { ActivatedRoute, Router } from '@angular/router';
import { AppointmentdetailModel } from '../../models/appointmentdetail-model';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: 'patient-order',
  templateUrl: './patientorder.component.html',
  styleUrls: ['./patientorder.component.scss']
})
export class PatientorderComponent implements OnInit {

  @ViewChild("previewcontent", { static: true }) previewcontent: ElementRef;
  previewcontentRecord: NgbModalRef;

  @ViewChild('patientorderviewer', { static: false })
  public patientorderviewer: OrderviewmasterComponent;

  @ViewChild('patientPreviousOrder', { static: false })
  public patientPreviousOrder: PreviousPatientOrdersComponent;

  @ViewChild('patientInfoComponent', { static: false })
  public patientInfoComponent: PatientinfoSearchComponent;

  @ViewChild('patientorderPrint', { static: false })
  public patientorderPrintComponent: PatientOrderPrintComponent;

  @ViewChild('orderItemDetailComponent', { static: false })
  public orderItemDetailComponent: OrderItemDetailComponent;

  item: OrdermasterModel = new OrdermasterModel();
  formGroup = new FormGroup({
    VisitNumber: new FormControl(null),
    VisitTypeId: new FormControl(null),
    // DoctorId: new FormControl("", Validators.required),
    DoctorId: new FormControl(null),
    OrderAmount: new FormControl(null),
    OrderDate: new FormControl(null),
    OrderTime: new FormControl(null),
    MotherCrNo: new FormControl(null),
    SearchFilter: new FormControl(null)
  });
  patientOrderDetailsData: OrdermasterModel[] = [];
  OrderDetailDisabled = true;
  visitNumberId: string = "";
  previewTitle = "";
  PreviewDisabled = true;
  public patientInfoDisabled: boolean = false;
  orderId: string;
  submitted = false;
  text: string = "CPOE";
  setAutoFavourite: boolean = true;
  PatientOrdernew: string;
  PatientOrderhistory: string;
  appointmentListDataByPatient: AppointmentdetailModel[] = [];
  visitTypeData: CommonDropdownModel[] = [];
  patientConsultinglabel: string;

  constructor(
    public translationService: ResourceTranslationService,
    public sanitizer: DomSanitizer,
    public modalService: NgbModal,
    public datepipe: DatePipe,
    public previewService: PreviewService,
    public common: CommonMethod,
    private formValidationService: FormValidationService,
    private patientorderService: PatientorderService,
    private router: Router,
    private route: ActivatedRoute,
    private sharedservice: SharedService
  ) { }

  ngOnInit() {
    this.item.orderStatus = "Pending";
    this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/man-shape.png");
    this.item.orderDate = this.datepipe.transform(new Date(), 'yyyy-MM-dd');
    this.item.orderTime = this.datepipe.transform(this.item.orderDate, 'hh:mm');

    this.PatientOrdernew = this.translationService.translate("PatientOrder.patientordernew");
    this.PatientOrderhistory = this.translationService.translate("PatientOrder.PatientOrderhistory");
    if(this.route.params) {
      this.route.params.subscribe((params) => {
        // var id = params["patientId"];
        var pid = params["patientId"];
        if(pid) {
          // var appid = params["appId"];
          var crNo = params["crNo"];
          this.visitNumberId = params["visitNumberId"];
          this.item.patientId = pid;
          this.item.motherCrNo = crNo;
          this.item.visitNumberId = this.visitNumberId;
          this.patientInfoDisabled = true;
          this.patientInfoComponent.getDataBYCrNo(this.item.motherCrNo);
          this.patientInfoComponent.onVisitNumberchange(this.item);
        }
        else {
          this.item.status = "ACTIVE";
        }
      });
    }
    this.sharedservice.getapplicableVisitTypeList().then((response) => {
      this.visitTypeData = response;
      this.item.visitTypeId = "Out Patient";
    })
  }

  CallBackPatientInfo(event) {
    this.item = event;
  }

  CallBackGetCrNo(event: any) {
    if (this.item.visitNumberId)
      this.OrderDetailDisabled = false;
    else
      this.OrderDetailDisabled = true;

    this.item.orderdetails = new Array<OrderdetailModel>();
    this.item.orderAmount = null;
    //this.item.doctorId = null;
    // this.item.visitNumberId = "";
    if(this.visitNumberId) {
      this.item.visitNumberId = this.visitNumberId;
    }
    this.appointmentListDataByPatient = this.patientInfoComponent.appointmentListDataByPatient;
    this.orderItemDetailComponent.appointmentListDataByPatient = this.appointmentListDataByPatient;

    this.orderItemDetailComponent.refreshPatientOrderHistoryView();
    this.patientorderviewer.refreshTreeData();
    var age = this.item.age;
    this.item.age = this.item.age;
    this.previewTitle = this.item.firstName + " . " + age + " . " + this.item.gender + " ( " + this.item.motherCrNo["name"];
  }

  public onVisitNumberchange(event) {
    if (this.item.doctorId)
      this.orderItemDetailComponent.onDoctorchange(this.item.doctorId);

    if(this.item.facilityId != undefined) {
      this.orderItemDetailComponent.onselectFacilityId(this.item.facilityId);
    }
    //for signed order does not display in grid
    // this.bindOrderByPatientIdVisitNumber();
    this.orderItemDetailComponent.getpatientcode(this.item.patientId);

    if(this.item.visitNumberId) {
      this.OrderDetailDisabled = false;
    }
    else {
      this.OrderDetailDisabled = true;
    }
    /* For only visit change time proper data not set issue temp */
    this.orderItemDetailComponent.item = this.item;
    //bind patient order details based on patient id and visit number
    this.orderItemDetailComponent.bindPatientOrderDetails();
  }

  getMedicationRecord() {
    this.patientorderviewer.medicationdata = [];
    this.patientOrderDetailsData.sort();

    var DrugsRecord = 0;
    var IVFluidsRecord = 0;

    /* Not remove */

    // for(let index = 0; index < this.orderItemDetailComponent.patientOrderDetailsData[0]; index++) {
    //  for(let child = 0; child < this.orderItemDetailComponent.patientOrderDetailsData[index].orderdetails.length; child++) {
    this.orderItemDetailComponent.patientOrderDetailsDataTreeView.orderdetails.forEach(childelement => {

      /*const element = this.orderItemDetailComponent.patientOrderDetailsData[index];
      const childelement = element.orderdetails[child];*/

      if (childelement.moduleName == "Drugs") {
        DrugsRecord++;
      }
      else if(childelement.moduleName == "IV Fluids") {
        IVFluidsRecord++;
      }
    });
    // }
    // }

    let drugData = {} as OrderViewerTreeData;
    drugData.id = '';
    drugData.name = "Drugs" + ' (' + DrugsRecord + ')';
    drugData.hasChild = false;
    this.patientorderviewer.medicationdata.push(drugData);

    let ivfluidData = {} as OrderViewerTreeData;
    ivfluidData.id = '';
    ivfluidData.name = "IV Fluids" + ' (' + IVFluidsRecord + ')';
    ivfluidData.hasChild = false;
    this.patientorderviewer.medicationdata.push(ivfluidData);

    // return this.patientorderviewer.medicationdata;
  }

  onSignSaveSelect() {
    if(this.item.patientId && this.item.visitNumberId) {
      this.item.status = "ACTIVE";
      this.item.orderStatus = "Signed";
      this.item.orderDate = this.datepipe.transform(new Date(), 'yyyy-MM-dd');
      this.item.orderTime = this.datepipe.transform(this.item.orderDate, 'hh:mm');
      if(this.item.orderdetails.length > 0) {
        if(this.item.id) {
          this.item.orderdetails.forEach((element: OrderdetailModel) => {
            element.orderId = this.item.id;
          });

          this.patientorderService.update(this.item).then((response: any) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg")
            );
            /* For the Preview in user id as Order Id */
            this.orderId = this.item.id;

            this.PreviewDisabled = false;
            this.patientInfoDisabled = true;
            this.patientPreviousOrder.BindPreviousOrderList();

            //   this.patientorderdetail.bindPatientOrderTreeView();
            /* For refresh Tree Order view */
            this.orderItemDetailComponent.refreshSignOrdersView();

            this.refreshOrderTreeViewData();
            this.orderItemDetailComponent.refreshOrderDetailTable();
            this.orderItemDetailComponent.clearModelRecord();

            //refresh patient order history table
            this.orderItemDetailComponent.refreshPatientOrderHistoryView();
          });
        } else {
          this.patientorderService.create(this.item).then(
            (response: any) => {
              //   this.item.id = response["id"];
              this.orderId = response.id;
              console.log(response);
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.SaveMsg")
              );
              this.item.orderdetails = new Array<OrderdetailModel>();
              this.PreviewDisabled = false;
              this.patientInfoDisabled = true;
              this.patientPreviousOrder.BindPreviousOrderList();

              /* For refresh Tree Order view */
              this.orderItemDetailComponent.refreshSignOrdersView();


              //      this.patientorderdetail.bindPatientOrderTreeView();
              //  this.bindPatientOrderDetails();
              this.refreshOrderTreeViewData();

              //no need to bind signed record in table.
              //this.refreshOrderDetailTable();
              //after sign and save table record will not available in grid.
              this.orderItemDetailComponent.patientorderdetail.patientOrderDetailsData = new OrdermasterModel();
              this.orderItemDetailComponent.patientorderdetail.Orderchildlist = new Array<displayGridData>();
              this.orderItemDetailComponent.patientorderdetail.tableComponent.refresh();

              this.orderItemDetailComponent.clearModelRecord();

              //refresh patient order history table
              this.orderItemDetailComponent.refreshPatientOrderHistoryView();
            },
            (rejected: RejectedResponse) => {
              this.formValidationService.BindServerErrors(this.formGroup, rejected);
            }
          );
        }
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate("PatientOrder.OrderItemValidation")
        );
      }
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("PatientOrder.PatientRequiredValidation")
      );
    }
  }

  refreshOrderTreeViewData() {
    this.patientorderviewer.nestedDataSource.data[0].expanded = false;
    this.patientorderviewer.nestedDataSource.data[0].children = [];
    this.patientorderviewer.nestedDataSource.data[1].expanded = false;
    this.patientorderviewer.nestedDataSource.data[1].children = [];
    this.patientorderviewer.nestedDataSource.data[2].expanded = false;
    this.patientorderviewer.nestedDataSource.data[2].children = [];

    this.patientorderviewer.refreshTreeData();
  }

  public onPreviewSelect(e) {
    this.patientorderPrintComponent.print(this.item.patientId, this.item.visitNumberId, this.orderId);
  }

  onClearSelect() {
    var clearText = this.translationService.translate("Common.AreYouSureYouWantToClear");
    Swal.fire({
      title: 'Warning',
      text: clearText,
      icon: 'question',
      cancelButtonText: "<label>Cancel</label>",
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: "Ok",
    }).then((result) => {
      if(result.value) {
        this.ClearPatientRecord();
      }
    });
  }

  ClearPatientRecord() {
    this.item = new OrdermasterModel();
    this.orderItemDetailComponent.childItem = new displayGridData();
    this.orderId = null;

    this.orderItemDetailComponent.patientorderdetail.patientOrderDetailsData = new OrdermasterModel();
    this.orderItemDetailComponent.patientorderdetail.Orderchildlist = new Array<displayGridData>();
    this.orderItemDetailComponent.patientorderdetail.tableComponent.refresh();

    this.orderItemDetailComponent.patientorderhistory.patienthistorydata = new Array<OrdermasterModel>();
    this.orderItemDetailComponent.patientorderhistory.childHistorydata = new Array<OrdermasterModel>();
    this.orderItemDetailComponent.patientorderhistory.CreateDataSourse();

    this.orderItemDetailComponent.searchModule = "";
    this.orderItemDetailComponent.flagCount = 0;
    this.item.visitTypeId = "Out Patient";
    this.patientInfoComponent.visitNumberData = [];

    this.orderItemDetailComponent.medicationPrintData = new Array<MedicationdetailsModel>();
    this.orderItemDetailComponent.laboretoryPrintData = new Array<LabordersModel>();
    this.orderItemDetailComponent.consumablePrintData = new Array<ConsumableOrderModel>();

    this.PreviewDisabled = true;
    this.patientInfoDisabled = false;

    this.orderItemDetailComponent.patientorderdetail.Orderchildlist = new Array<displayGridData>();
    //outemit this.refreshOrderTreeViewData();

    //Quick Order refresh
    if(this.orderItemDetailComponent.patientquickorder) {
      this.orderItemDetailComponent.patientquickorder.labData = [];
      this.orderItemDetailComponent.patientquickorder.medicationData = [];
      this.orderItemDetailComponent.patientquickorder.consumData = [];
    }
    this.OrderDetailDisabled = true;
    this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/man-shape.png");

    this.orderItemDetailComponent.clearModelRecord();
  }

  onBackClick() {
    var cancelText = this.translationService.translate("Common.youSureWanttoAreCancel");
    Swal.fire({
      title: 'Warning',
      text: cancelText,
      icon: 'question',
      cancelButtonText: "<label>Cancel</label>",
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: "Ok",
    }).then((result) => {
      if(result.value) {
        this.backToList();
      }
    });
  }

  private backToList() {
    if(this.patientInfoDisabled) {
      this.router.navigate(["/cpoe/dwb-list"]);
    }
    else {
      this.router.navigate(["/dashboard"]);
    }
  }

  get f() {
    return this.formGroup.controls;
  }

  onOrderDetailSelect(event: displayGridData) {
    let IsAvailable = null;
    IsAvailable = this.orderItemDetailComponent.patientorderdetail.Orderchildlist.find((x) => x.moduleId === event.moduleId)
    if(IsAvailable == null) {
      event.deleteflag = this.orderItemDetailComponent.flagCount++;
      this.orderItemDetailComponent.patientorderdetail.patientOrderDetailsData = new OrdermasterModel();
      event.doctorId = this.item.doctorId;
      event.orderStatus = "Pending";
      this.orderItemDetailComponent.patientorderdetail.Orderchildlist.push(event);
      this.orderItemDetailComponent.patientorderdetail.tableComponent.refresh();

      let orderdetailModel = {} as OrderdetailModel;
      orderdetailModel.moduleName = event.mainmoduleName;
      orderdetailModel.moduleId = event.moduleId;
      orderdetailModel.otherDetail = event.otherDetail;
      orderdetailModel.taperingDose = event.taperingDose;
      orderdetailModel.deleteflag = event.deleteflag;
      this.item.orderdetails.push(orderdetailModel);

      if(event.mainmoduleName == "laboratory") {
        let labData = {} as LabordersModel;
        labData = JSON.parse(event.otherDetail);

        labData.LaboretoryName = event.moduleName;

        this.item.orderAmount = this.item.orderAmount > 0 ? this.item.orderAmount + labData.totalPrice : labData.totalPrice;
      } else if(event.mainmoduleName == "Drugs" || event.mainmoduleName == "IV Fluids") {
        let mediData = {} as MedicationdetailsModel;
        mediData = JSON.parse(event.otherDetail);

        mediData.frequency = this.orderItemDetailComponent.frequencyData.find((x) => x.id === mediData.frequency).name
        mediData.duration = this.orderItemDetailComponent.durationData.find((x) => x.id === mediData.duration).name
        mediData.MedicationName = event.moduleName;
        mediData.displayMedication = this.orderItemDetailComponent.medicationModel.displayMedication;

        this.item.orderAmount = this.item.orderAmount > 0 ? this.item.orderAmount + mediData.amount : mediData.amount;
      }
      else if(event.mainmoduleName == "Consumable") {
        let consData = {} as ConsumableOrderModel;
        consData = JSON.parse(event.otherDetail);
        this.item.orderAmount = this.item.orderAmount > 0 ? this.item.orderAmount + consData.amountPrice : consData.amountPrice;

        consData.ConsumableName = event.moduleName;
      }
    }
    else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("PatientOrder.OrderItemAddedValidation")
      );
    }
  }

  _keyPress(event: any) {
    const pattern = /^[0-9]*$/;
    let inputChar = String.fromCharCode(event.charCode);

    if (!pattern.test(inputChar)) {
      // invalid character, prevent input
      event.preventDefault();
    }
  }

  ////01-02-21////
  focusOutFunction(event, fcName) {
    if(event.target.value.length > 0) {
      this.IsValidDate(event.target.value, fcName);
    }
  }

  IsValidDate(inputDate, fcName) {
    var date = Date.parse(inputDate);
    if (isNaN(date)) {
      this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
    } else {
      if (new Date(inputDate).getFullYear().toString().length != 4) {
        this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
      } else {
        this.formGroup.controls[fcName].setErrors(null);
      }
    }
  }

  orderTreeViewCountBinding(event) {
    this.patientorderviewer.medicationCount = 0;
    this.patientorderviewer.labCount = 0;
    this.patientorderviewer.consumableCount = 0;
    this.patientorderviewer.radiologyCount = 0;

    /* For Order tree changes  */

    // for(let index = 0; index < event.length; index++) {
    //  for(let child = 0; child < event[index].orderdetails.length; child++) {
    event.orderdetails.forEach(childelement => {

      /* const element = event[index];
      const childelement = element.orderdetails[child]; */

      if (childelement.moduleName == "laboratory") {
        this.patientorderviewer.labCount++;
      }
      else if(childelement.moduleName == "Drugs" || childelement.moduleName == "IV Fluids") {
        this.patientorderviewer.medicationCount++;
      }
      else if(childelement.moduleName == "Consumable") {
        this.patientorderviewer.consumableCount++;
      }
    });
    // }
    // }
  }

  callBackGetOrderDetails(event) {
    if(!this.item.id) {
      this.item.id = event.id;
      this.item.tenantId = event.tenantId;
    }
    this.item.orderdetails = event.orderdetails;
  }
}

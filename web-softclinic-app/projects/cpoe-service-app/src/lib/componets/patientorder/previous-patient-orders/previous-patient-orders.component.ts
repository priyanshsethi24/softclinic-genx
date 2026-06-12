import { DatePipe } from '@angular/common';
import { Component, OnInit, Output, TemplateRef, ViewChild, EventEmitter } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { DomSanitizer } from '@angular/platform-browser';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { PatientregistrationService } from 'patient-service-app';
import { CommonDropdownModel, CommonMethod, OrdermasterModel, TableColumn, TableComponent } from 'pck-general-components';
import { displayGridData } from '../../../models/ordermaster-model';
import { PatientorderService } from '../../../services/patientorder-service';
import { SharedService } from '../../../services/shared.service';
import { PatientPreviousOrderListComponent } from '../patient-previous-order-list/patient-previous-order-list.component';

@Component({
  selector: 'cpoe-previous-patient-orders',
  templateUrl: './previous-patient-orders.component.html',
  styleUrls: ['./previous-patient-orders.component.scss']
})
export class PreviousPatientOrdersComponent implements OnInit {
  @Output() onOrderSelect = new EventEmitter<any>();
  @ViewChild('previousOrderContent', { static: true }) previousOrderContent: TemplateRef<any>;
  @ViewChild("previousOrderTable", { static: true })
  public previousOrderTable: TableComponent;

  @ViewChild('orderListData', { static: false })
  public orderListData: PatientPreviousOrderListComponent;
  data: OrdermasterModel = new OrdermasterModel();
  datasource = new MatTableDataSource<displayGridData>([]);
  patientPrefixData: CommonDropdownModel[] = [];
  modalReference: NgbModalRef;
  closeResult: string;
  slideConfig2 = {
    className: 'center',
    centerMode: true,
    infinite: true,
    centerPadding: '0',
    slidesToShow: 1,
    speed: 500,
    dots: true,
  };
  previousorderdata: OrdermasterModel[] = [];
  prefix: string;
  Dob: any;
  years: string;

  constructor(
    private patientorderService: PatientorderService,
    private patientregistrationservice: PatientregistrationService,
    public modalService: NgbModal,
    public sanitizer: DomSanitizer,
    public datepipe: DatePipe,
    public common: CommonMethod,
    public sharedService: SharedService
  ) { }

  ngOnInit() {
    this.sharedService.getprefix("", "").then((response: any) => {
      this.patientPrefixData = response.value;
    })
    this.BindPreviousOrderList();
  }

  BindPreviousOrderList() {
    var odate = new Date();
    this.prefix = "";

    this.patientorderService.gePreviousOrderList(odate.toDateString()).
      then((response) => {
        this.previousorderdata = response;
        this.previousorderdata.forEach(element => {
          this.patientregistrationservice.getPatientregistration(element.patientId).then((response) => {
            element.firstName = response.patregi.firstName;
            element.lastName = response.patregi.lastName;
            element.middleName = response.patregi.middleName;

            this.prefix = this.patientPrefixData.find(x => x.id === response.patregi.patientprefixId).displayName;

            var timeDiff = Math.abs(Date.now() - new Date(response.patregi.dob).getTime());
            element.dob = response.patregi.dob;
            this.Dob = this.datepipe.transform(response.patregi.dob, this.common.datepipeFormat) + "(" + Math.floor(timeDiff / (1000 * 3600 * 24) / 365.25) + " Years)";
            this.years = Math.floor(timeDiff / (1000 * 3600 * 24) / 365.25) + " Years";

            element.gender = response.patregi.gender;
            if (response["patientPhotographDetail"].imagePath != null && response["patientPhotographDetail"].imagePath != "" && response["patientPhotographDetail"].imagePath != undefined)
              element.imagePath = this.sanitizer.bypassSecurityTrustUrl(response["patientPhotographDetail"].imagePath);
            else if (element.gender == "FEMALE")
              element.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/female-shape.png");
            else
              element.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/man-shape.png");

          })
        })
        console.log("Previous Data:" + this.previousorderdata);
      });
  }
  openfunction(content) {
    this.modalService.open(this.previousOrderContent).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  private getDismissReason(reason: any): string {
    if(reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if(reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }

  PreviousOrderOnclick(content, id) {
    this.modalReference = this.modalService.open(content, {
      size: "lg",
    });
    this.modalReference.result.then(() => { console.log('When user closes'); }, () => {
    });


    this.previousorderdata.forEach(element => {
      if (element.id == id) {
        console.log(element.orderdetails);
        this.data = element;
        //this.orderListData.prepareDataSource(element.orderdetails);
      }
    });
  }

  onOrderDetailSelect(event: displayGridData) {
    console.log(event);
    this.onOrderSelect.emit(event);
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
      name: "status",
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
      isDefaultColumn: false,
      visible: true,
    }
  ];
}

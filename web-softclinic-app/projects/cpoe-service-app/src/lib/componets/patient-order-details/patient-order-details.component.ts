import { DatePipe } from "@angular/common";
import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  TableComponent,
  TableColumn,
  TableActionColumn,
  CommonMethod,
  CsvExportService,
  Filter,
  OrdermasterModel,
} from "pck-general-components";
import { PatientorderService } from "../../services/patientorder-service";
import { SharedService } from "../../services/shared.service";
import { PatientOrderPrintComponent } from "../patientorder/patient-order-print/patient-order-print.component";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "cpoe-patient-order-details",
  templateUrl: "./patient-order-details.component.html",
  styleUrls: ["./patient-order-details.component.scss"],
})
export class PatientOrderDetailsComponent implements OnInit {
  @ViewChild("patientorderPrint", { static: true })
  public patientorderPrintComponent: PatientOrderPrintComponent;
  @Input() tableListName: string = "Patient-Order-Details-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<OrdermasterModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  pateintId: string = "";
  doctorId: string = "";
  patientList: any;
  primaryConsultantData: CommonDropdownModel[] = [];
  ganderdata: CommonDropdownModel[];
  patientId: string;
  visitNumberId: string;
  orderId: string;
  edit: string = "";
  print: string = "";
  contentdata: any;
  fileNameOfPdf: any;
  ToUserMail: string;
  htmlHeaderData: any;
  htmltopdfstring: any;
  doctorData: any;
  isApiInProgress: boolean = false;

  constructor(
    private router: Router,
    public translationService: ResourceTranslationService,
    private sharedservice: SharedService,
    private datePipe: DatePipe,
    private patientorderService: PatientorderService,
    private commonmethod: CommonMethod,
    private csvexportservice: CsvExportService,
    public common: CommonMethod
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  create() {
    this.router.navigate(["cpoe/diagnosis/create"]);
  }
  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            resolve(response);
          });
        })
    );
  }

  ExportCSV(event: any) {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body
      );
    });
  }
  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isApiInProgress) {
        reject("API already in progress");
        return;
      }
      this.isApiInProgress = true;
      SwalLoaderUtility.showLoader();
      const selectedId = this.selectedCodeId
        ? this.selectedCodeId
        : this.selectedNameId;
      this.patientorderService
        .getOrderList(filter, selectedId, this.pateintId, this.doctorId)
        .then((response: any) => {
          var pateintIds = response.body.map((x) => x.patientId);
          this.BindMasterData(pateintIds)
            .then(() => {
              response.body.forEach((element: OrdermasterModel) => {
                console.log(this.patientList);
                const patientName = this.patientList.find(
                  (x) => x.id === element.patientId
                );
                if (patientName) {
                  element.name = patientName.displayName;
                  const genderId = this.ganderdata.find(
                    (x) => x.id === patientName.patregi.gender
                  );
                  if (genderId) {
                    element.gender = genderId.displayName;
                  } else {
                    element.gender = "";
                  }
                  if (patientName.patregi.dob) {
                    element.AgeCalculate = this.commonmethod.CalculateAgeGender(
                      patientName.patregi.dob,
                      element.gender
                    );
                  }
                }

                const Doctor = this.primaryConsultantData.find(
                  (x) => x.id === element.doctorId
                );
                if (Doctor) {
                  if (Doctor.displayName)
                    element.doctorName = Doctor.displayName;
                  else element.doctorName = Doctor.name;
                } else {
                  element.doctorName = "";
                }
                element.orderDate = this.datePipe.transform(
                  element.orderDate,
                  this.common.datepipeFormat
                );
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
        });
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (
      event.columnName === "displayName" ||
      event.columnName === "orderStatus" ||
      event.columnName === "visitNumberId"
    ) {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "name") {
      if (selectedColumn) this.pateintId = selectedColumn.id;
      else this.pateintId = "";
    }
    if (event.columnName === "doctorName") {
      if (selectedColumn) this.doctorId = selectedColumn.id;
      else this.doctorId = "";
    }

    this.tableComponent.refresh();
  }

  private BindMasterData(pateintIds: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getPatientListDist(pateintIds),
        this.sharedservice.geConsultingDoctorList(),
        this.sharedservice.fetch_Enum_From_PatientService("Gender"),
      ]).then(function (response: any) {
        current.patientList = response[0];
        current.primaryConsultantData = response[1];
        current.ganderdata = response[2];
        resolve();
      });
    });
  }
  public infodetailColumns: TableColumn[] = [
    {
      label: "PatientOrderList.Code",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientOrderList.OrderDate",
      name: "orderDate",
      orderBy: "orderDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.PatientName",
      name: "name",
      orderBy: "patientId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.AgeGender",
      name: "AgeCalculate",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientOrderList.OrderStatus",
      name: "orderStatus",
      orderBy: "orderStatus",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientOrderList.DoctorName",
      name: "doctorName",
      orderBy: "doctorId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  public actionColumns: TableActionColumn[] = [
    // {
    //   icon: "edit",
    //   // title: "Edit",
    //title: "Common.Edit",
    //   title: this.edit = this.translationService.translate("Common.Edit"),
    //   click: (row: any) => {
    //     this.redirectToEdit(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
    // {
    //   icon: "delete",
    //   // title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    //   click: (row: any) => {
    //     this.deleteItem(row.id);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "INACTIVE") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    {
      icon: "print",
      title: "Common.Print",
      //title: this.print = this.translationService.translate("Common.Print"),
      click: (row: any) => {
        this.contentdata = undefined;
        this.patientorderPrintComponent
          .print(row.patientId, row.appointmentId, row.id)
          .then((htmlresponse) => {
            this.contentdata = htmlresponse;
            this.htmlHeaderData = this.patientorderPrintComponent.headerData();
            this.htmltopdfstring = this.htmlHeaderData + this.contentdata;
            this.htmltopdfstring = this.htmltopdfstring.replace(
              /\x3C!--.*?-->/gs,
              ""
            );
            this.htmltopdfstring = this.htmltopdfstring.replace(
              "<img ",
              '<img style="height: 100px;"'
            );
            this.htmltopdfstring = this.htmltopdfstring.replace(
              "max-width: 950px; ",
              ""
            );
            this.fileNameOfPdf = row.crNumber + "-" + row.name;
            this.ToUserMail = row.emailId;
          });
        // this.patientId = row.patientId;
        // this.visitNumberId = row.visitNumberId;
        // this.orderId = row.id;

        // this.redirectToPrint();
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        if (row.status == "INACTIVE") {
          return false;
        } else {
          return true;
        }
      },
    },
  ];

  redirectToEdit(row: OrdermasterModel) {
    this.router.navigate(["cpoe/patientorder/edit", row.id]);
    //  this.router.navigate(["cpoe/diagnosis/edit", row.id]);
  }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === "E") {
      event.preventDefault();
      this.ExportCSV(event);
    }
  }

  // redirectToPrint() {
  //   this.patientorderPrintComponent.print(this.patientId, this.visitNumberId, this.orderId);
  // }
}

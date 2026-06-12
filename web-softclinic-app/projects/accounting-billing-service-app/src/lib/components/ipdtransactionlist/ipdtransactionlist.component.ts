import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { SharedService } from "../../services/shared.service";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  MatSelectComponent,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import moment from "moment";
import { IDropdownSettings } from "ng-multiselect-dropdown";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  OPDTransactionFilterModel,
  OpdtransactionlistDetails,
} from "../../models/opdtransactionlist-model";
import { MatTableDataSource } from "@angular/material/table";
import { DatePipe } from "@angular/common";
import { NgxSpinnerService } from "ngx-spinner";

@Component({
  selector: "acc-ipdtransactionlist",
  templateUrl: "./ipdtransactionlist.component.html",
  styleUrls: ["./ipdtransactionlist.component.css"],
})
export class IpdtransactionlistComponent implements OnInit {
  @ViewChild("FacilityName", { static: false })
  public FacilityNameComponent: MatSelectComponent;
  @ViewChild("ConsultentName", { static: false })
  public ConsultentNameComponent: MatSelectComponent;
  @ViewChild("ServiceGroupName", { static: false })
  public ServiceGroupNameComponent: MatSelectComponent;
  @ViewChild("OPDDetailstransaction", { static: true })
  OPDDetailstransaction: TemplateRef<any>;
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @ViewChild("Company") public CompanyDataComponent: MatSelectComponent;
  @Input() tableListName: string = "IPD-Transaction-List";

  item: any = {};
  submitted = false;
  serviceGroupName: string;
  modalReference: NgbModalRef;

  selectedServices: any[] = [];
  serviceGrouplist: any = [];
  doctorData: CommonDropdownModel[] = [];
  opdtransationdata: OpdtransactionlistDetails[];
  opdfilterdata: OPDTransactionFilterModel = new OPDTransactionFilterModel();

  selectedTpiData;

  public frmdt1: any;
  public frmdt: any;
  public todt1: any;
  public todt: any;
  public fid: string;
  public doctorid: any = [];
  public sgroupid: any = [];
  filterValueData: CommonDropdownModel[];
  serviceids: any = [];
  visittype: any = "INPATIENT";
  dataSource: MatTableDataSource<any>;
  Count: any;
  pageSize: number = 10;
  filter1: Filter = new Filter(1, this.pageSize);
  filter: string;
  filterby: string;
  organisationid: string;

  formGroup = new FormGroup({
    FacilityName: new FormControl("", Validators.required),
    FromDate: new FormControl("", Validators.required),
    ToDate: new FormControl("", Validators.required),
    filterby: new FormControl("", Validators.required),
    ConsultentName: new FormControl(),
    serviceGroupName: new FormControl(),
    OrganisationName: new FormControl(""),
  });

  dropdownSettings = {
    singleSelection: false, // Allow multiple selections
    idField: "id", // The field used as the identifier
    textField: "displayName", // The field displayed in the dropdown
    selectAllText: "Select All",
    unSelectAllText: "Unselect All",
    searchPlaceholderText: "Search...",
    allowSearchFilter: true,
    itemsShowLimit: 4,
    disableSearch: false, // Allow filtering the list
  };

  constructor(
    public commonmethod: CommonMethod,
    public sharedService: SharedService,
    public common: CommonMethod,
    private datepipe: DatePipe,
    private csvexportservice: CsvExportService,
    private spinner: NgxSpinnerService,
  ) {}

  async ngOnInit() {
    this.item.userId = this.commonmethod.getTokenValue("UserId");
    if (this.item.userId) {
      const response = await this.sharedService.getSystemSetting(
        this.item.userId,
      );

      if (response) {
        this.item.facilityId = response.facilityId;
        const facilities = await this.getFacility();
        this.FacilityNameComponent.setDataSource(facilities);
        if (this.item.facilityId) {
          this.selectChangeHandler(this.item.facilityId);
        }
      }
    }

    this.sharedService.geConsultingDoctorList().then((response: any) => {
      this.doctorData = response;
      var alldata = { id: "", name: "All", displayName: "All" };
      this.doctorData.unshift(alldata);
    });

    this.sharedService.geCompanyList().then((response: any) => {
      this.CompanyDataComponent.setDataSource(response);
    });

    this.filterby = "ServiceGroupWise";
    this.formGroup.patchValue({ filterby: this.filterby }, { emitEvent: false });
    this.sharedService.getfilterValuelist().then((response) => {
      this.filterValueData = response;
    });

    this.formGroup.controls["FromDate"].setValue("01/01/2026");
    this.formGroup.controls["ToDate"].setValue(moment().format("DD/MM/YYYY"));

    this.onfilterChange(this.filterby);
  }

  getFacility(): Promise<any[]> {
    return new Promise((resolve) => {
      this.sharedService.getfacilitylist("", "").then((response: any) => {
        this.FacilityNameComponent.setDataSource(response.value);
        resolve(response.value);
      });
    });
  }

  onfilterChange(event) {
    this.filterby = event;
    if (event == "ServiceWise") {
      this.filter = "service";
    } else if (event == "ServiceGroupWise") {
      this.filter = "servicegroup";
    } else if (event == "ServiceTypewise") {
      this.filter = "servicetype";
    }

    this.ServiceName(this.filter);
  }
  ServiceName(filter): void {
    this.sharedService
      .getservicesgroupname1(this.filter)
      .then((response: any) => {
        this.serviceGrouplist = response;
      });
  }

  selectChangeHandler(event) {
    this.item.facilityId = event;
    this.formGroup.patchValue({ FacilityName: event }, { emitEvent: false });
  }

  selectservicegroup(event) {
    this.item.serviceGroupName = event;
  }

  selectdoctorname(event) {
    // const selectedDoctor = event.value;
    // this.item.doctorname = selectedDoctor;
    this.item.doctorname = event?.id;
  }

  onDateChange(datevalue, fieldName) {
    const formattedDate = new Date(datevalue).toISOString().split("T")[0]; // Format as 'YYYY-MM-DD'
    if (fieldName === "FromDate") this.item.fromDate = datevalue;
    else if (fieldName === "ToDate") {
      this.item.toDate = datevalue;
    }
    console.log("to date", this.item.todate);
    console.log("from date", this.item.fromDate);
  }

  searchOPD() {
    const fromDateVal = this.formGroup.controls["FromDate"].value;
    const toDateVal = this.formGroup.controls["ToDate"].value;

    if (!fromDateVal || !toDateVal) {
      return;
    }

    this.frmdt = moment(fromDateVal, "DD/MM/YYYY").format("YYYY-MM-DD");
    this.todt = moment(toDateVal, "DD/MM/YYYY").format("YYYY-MM-DD");

    if (!moment(this.frmdt).isValid() || !moment(this.todt).isValid()) {
      return;
    }

    this.fid = this.formGroup.controls["FacilityName"].value;
    this.doctorid = this.formGroup.controls["ConsultentName"].value;
    this.sgroupid = this.selectedServices.map((x) => x.id);
    this.serviceids = this.sgroupid;

    this.opdfilterdata.fromdate = this.frmdt;
    this.opdfilterdata.todate = this.todt;
    this.opdfilterdata.facilityId = this.fid;
    this.opdfilterdata.doctorid = this.doctorid;
    this.opdfilterdata.servicegroupid = this.sgroupid;
    this.opdfilterdata.filterby = this.filterby;

    this.spinner.show("OPDDetailstransaction");
    this.tableComponent.bind(
      (filter: Filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            this.spinner.hide("OPDDetailstransaction");
            resolve(response);
          }).catch((error) => {
            this.spinner.hide("OPDDetailstransaction");
            reject(error);
          });
        }),
    );
    this.tableComponent.refresh();
  }

  IsValidDate(inputDate, fcName) {
    try {
      if (inputDate) {
        var dateobj = moment(inputDate);
        if (dateobj.isValid() === false) {
          this.formGroup.controls[fcName].setErrors({ incorrect: true });
        } else {
          this.formGroup.controls[fcName].setErrors(null);
        }
      } else {
        this.formGroup.controls[fcName].setErrors({ required: true });
      }
    } catch {
      this.formGroup.controls[fcName].setErrors({ incorrect: true });
    }
  }

  clearOPD() {
    this.formGroup.reset();
    this.selectedServices = [];
    this.serviceids = [];
    this.frmdt = undefined;
    this.todt = undefined;
    this.fid = undefined;
    this.doctorid = [];
    this.sgroupid = [];
    this.organisationid = undefined;
    this.item.doctorname = undefined;
    this.item.fromDate = undefined;
    this.item.toDate = undefined;
    this.filterby = "ServiceGroupWise";
    this.formGroup.controls["filterby"].setValue(this.filterby);
    this.formGroup.controls["FromDate"].setValue("01/01/2026");
    this.formGroup.controls["ToDate"].setValue(moment().format("DD/MM/YYYY"));
    if (this.item.facilityId) {
      this.formGroup.controls["FacilityName"].setValue(this.item.facilityId);
    }
    this.onfilterChange(this.filterby);
    this.tableComponent.refresh();
  }

  onItemSelect(item: any, isSelected: boolean) {
    //this.sgroupid = this.selectedServices.map(x => x.id).join(',');
    // this.sgroupid = this.selectedServices.map(x => x.id);
    // this.opdfilterdata.servicegroupid = this.sgroupid;
  }

  onDeSelect(item: any) {
    const index = this.selectedServices.indexOf(item.id);
    if (index > -1) {
      this.selectedServices.splice(index, 1); // Remove the deselected service id
    }
  }

  OnModalClose(event) {
    this.modalReference.close("");
    if (event && event.length > 0) {
      this.opdfilterdata = event;
    }

    if (event && Array.isArray(event)) {
      this.serviceids = event.filter((id) => id); // Filter out any undefined/null values
    } else {
      this.serviceids = [];
    }

    this.tableComponent.refresh();
  }

  selecAdmittingDoctor(id) {
    this.organisationid = id;
  }

  async ExportCSV(event: any) {
    if (!this.frmdt || !this.todt) {
      return;
    }
    const totalCount = this.tableComponent.totalCount;
    if (!totalCount || totalCount === 0) {
      return;
    }
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = totalCount;
    const response = await this.ProcessDataMapping(filter);
    if (response && response.body && response.body.length > 0) {
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body,
        "",
        "IPDTransactionDetails",
      );
    }
  }



  ProcessDataMapping(filter): Promise<any> {
    return new Promise((resolve, reject) => {
      const serviceGroupid = this.serviceids.join(",");
      const visittype = this.visittype;
      const frmdt = this.frmdt;
      const todt = this.todt;
      const facilityid = this.fid;
      const doctorId = this.doctorid;
      const organisationid = this.organisationid;
      const filterby = this.filterby;

      this.sharedService
        .fetchOPDTransacttionData(
          filter,
          frmdt,
          todt,
          serviceGroupid,
          facilityid,
          doctorId,
          organisationid,
          visittype,
          filterby,
        )
        .then((response) => {
          response.body.forEach((element) => {
            ((element.billDate = this.datepipe.transform(
              element.billDate,
              this.commonmethod.dateTimepipeFormat,
            )),
              (element.createDateTime = this.datepipe.transform(
                element.createDateTime,
                this.commonmethod.dateTimepipeFormat,
              )));
          });

          resolve(response);
        })
        .catch((error) => {
          console.error("Error fetching OPD transaction data:", error);
          reject(error);
        });
    });
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.repeat) return;

    const modalElement = document.querySelector('.modal.show');
    if (modalElement) {
      return;
    }

    // Alt+Shift+S: Search
    if (event.altKey && event.shiftKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.searchOPD();
      return;
    }

    // Alt+Shift+E: Export CSV
    if (event.altKey && event.shiftKey && event.code === 'KeyE') {
      event.preventDefault();
      event.stopPropagation();
      this.ExportCSV(event);
      return;
    }

    // Alt+Shift+X: Clear
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.clearOPD();
      return;
    }

    // Escape: Clear
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.clearOPD();
      return;
    }
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "IpdTransaction.PatientCrNo",
      name: "crno",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.IPNO",
      name: "admissionCode",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.PatientName",
      name: "patientName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Patient.Age",
      name: "age",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Gender",
      name: "gender",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Serviceslist.MobileNo",
      name: "mobileNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Address",
      name: "address",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.DoctorName",
      name: "doctorName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    // {
    //   label: "Common.VoucherDate",
    //   name: "voucherDate",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
    // {
    //   label: "Common.VoucherNo",
    //   name: "voucherNo",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
    // {
    //   label: "Receiptlist.BillNo",
    //   name: "billNo",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
    // {
    //   label: "Claim.BillDate",
    //   name: "billDate",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
    {
      label: "Service.ServiceName",
      name: "serviceName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.serviceAmount",
      name: "serviceAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "DWB.createByUser",
      name: "createByUserName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "DWB.createDateandTime",
      name: "createDateTime",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}

import { toDate } from "date-fns";
import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import { SharedService } from "../../../services/shared.service";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { SalaryOverviewModel } from "../../../models/salary-overview-model";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { AttendanceModelService } from "../../../services/attendance-form-service";
import moment from "moment";
import { DatePipe } from "@angular/common";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: "hr-salary-overview",
  templateUrl: "./salary-overview.component.html",
  styleUrls: ["./salary-overview.component.css"],
})
export class SalaryOverviewComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "";
  click$ = new Subject<string>();
  focus$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  employeeName: any;
  EmployeeData: CommonDropdownModel[];
  item: SalaryOverviewModel = new SalaryOverviewModel();
  modalReference: NgbModalRef;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;

  constructor(
    public sharedservice: SharedService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private attendanceModelService: AttendanceModelService,
    private commonmethod: CommonMethod,
    public datepipe: DatePipe
  ) {}

  ngOnInit(): void {
    // this.prepareDataSource(this.item.employeeId, this.item.selectedDate);
  }

  formGroup = new FormGroup({
    employeeName: new FormControl(""),
    employeeId: new FormControl("", Validators.required),
    SelectedDate: new FormControl("", Validators.required),
  });

  searchemployeename = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap((term) =>
        term === ""
          ? []
          : new Promise((resolve, reject) => {
              this.BindMasterData(term).then(() => {
                resolve(this.EmployeeData);
                return this.EmployeeData;
              });
            })
      ),
      catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  private BindMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getEmployeeData(
          "startswith(tolower(name), '" +
            term +
            "')" +
            " and contains(tolower((name)),tolower('" +
            term +
            "')) or contains(tolower((code)),tolower('" +
            term +
            "'))",
          "id,Code,name,displayName",
          false
        ),
      ]).then(function (response) {
        current.EmployeeData = response[0].value;
        resolve();
      });
    });
  }

  clearEmployeeName() {
    if (
      !this.employeeName ||
      this.employeeName == undefined ||
      this.employeeName == ""
    ) {
      this.item.employeeId = "00000000-0000-0000-0000-000000000000";
    }
  }

  public onEmployeeChange(event) {
    this.item.employeeId = event.item.id;
    this.employeeName = event.item.name;
  }

  formatter(value: any) {
    if (value.name) return value.name;
    return value;
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "SelectedDate") {
      // this.item.selectedDate = datevalue;
      // this.item.selectedDate = moment.utc(datevalue).local().format('YYYY-MM-DD HH:mm:ss');
      // this.item.selectedDate = datevalue.toDate();
      this.item.selectedDate = this.datepipe.transform(datevalue, "yyyy-MM-dd");
    }
  }

  SearchData() {
    this.prepareDataSource(this.item.employeeId, this.item.selectedDate);
  }

  clearSearchData() {
    this.item.selectedDate = "";
    this.employeeName = "";
    this.item.employeeId = "";
    this.item.employeeName = "";
    this.formGroup.controls["employeeName"].setValue("");
    this.formGroup.controls["employeeId"].setValue("");
    this.formGroup.controls["SelectedDate"].setValue("");
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "view",
      click: (row: SalaryOverviewModel) => {
        // console.log(row);
        this.item = row;
        this.item.employeeName = this.employeeName.name;
        this.item.selectedDate = this.formGroup.controls["SelectedDate"].value;
        this.Modalpopup();
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  public prepareDataSource(employeeId: string, selectedDate: string) {
    SwalLoaderUtility.showLoader();
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.attendanceModelService
            .getSalaryOverviewData(employeeId, selectedDate)
            .then((response: any) => {
              const result = response.body;
              resolve(result);
              SwalLoaderUtility.hideLoader();
            })
            .catch((reason) => {
              reject(reason);
              SwalLoaderUtility.hideLoader();
            });
        })
    );
    this.tableComponent.refresh();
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
    // this.tableComponent.refresh();
  }
}

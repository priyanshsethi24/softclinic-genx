import { DatePipe } from "@angular/common";
import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { LabReportModel } from "../../../../models/lab-report-model";
import { LabReportService } from "../../../../services/lab-report-service";
import { SharedService } from "../../../../services/shared.service";

@Component({
  selector: "cpoe-lab-report",
  templateUrl: "./lab-report.component.html",
  styleUrls: ["./lab-report.component.scss"],
})
export class LabReportComponent implements OnInit {
  @Input() tableListName: string = "Lab-Report-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<LabReportModel>([]);

  @Output() onLabReportEdit = new EventEmitter<any>();

  investigationData: CommonDropdownModel[] = [];
  uomData: CommonDropdownModel[] = [];

  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  public appointmentId: string = "";
  public patientId: string = "";
  public status: string = "ACTIVE";
  CodedDataList: any;

  constructor(
    private labReportService: LabReportService,
    private sharedservice: SharedService,
    public translationService: ResourceTranslationService,
    public commonmethod: CommonMethod,
    public datepipe: DatePipe,
    private formValidationService: FormValidationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.labReportService
            .getLabReports(
              filter,
              selectedId,
              this.appointmentId,
              this.patientId,
              this.status
            )
            .then((response: any) => {
              var invIds = response.body.map((k) => k.investigation);
              this.BindMasterData(invIds).then(() => {
                response.body.forEach((element: LabReportModel) => {
                  const investigation = this.investigationData.find(
                    (x) => x.id === element.investigation
                  );
                  if (investigation) {
                    if (investigation.displayName)
                      element.investigationDisplay = investigation.displayName;
                    else element.investigationDisplay = investigation.name;
                  }
                  const uom = this.uomData.find((x) => x.id == element.uom);
                  if (element.labResult && this.isGuid(element.labResult)) {
                    this.CodedDataList.forEach((element) => {
                      element.displayName = element.name;
                    });
                    var code = this.CodedDataList.find(
                      (x) => x.id == element.labResult
                    );
                    if (code && uom) {
                      element.labResultUom = code.displayName + " " + uom.name;
                    } else if (code) {
                      element.labResultUom = code.displayName;
                    }
                  } else {
                    if (uom && element.labResult) {
                      element.labResultUom =
                        element.labResult + "  " + uom.name;
                    } else
                      element.labResultUom = element.labResult
                        ? element.labResult
                        : "";
                  }
                  element.dateDisplay = this.datepipe.transform(
                    element.labDate,
                    this.commonmethod.datepipeFormat
                  );
                });
                resolve(response);
              });
              resolve(response);
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }

  private BindMasterData(invIds?: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getInvestigationList("id in( " + invIds + ")", ""),
        this.sharedservice.getUOMList("uomTypeId eq 'LABORATORYUOM'", ""),
        this.sharedservice.getInvestigationTypeList(
          "InvestigationResultType eq 'CODEDELEMENT'",
          ""
        ),
      ]).then(function (response: any) {
        current.investigationData = response[0].value;
        current.uomData = response[1].value;
        current.CodedDataList = response[2].value;
        resolve();
      });
    });
  }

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
    this.tableComponent.refresh();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Common.Edit",
      //title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      title: "Common.Remove",
      //title: this.translationService.translate("Common.Remove"),
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.status == "INACTIVE") {
          return false;
        } else {
          return true;
        }
      },
    },
    // {
    //   icon: "print",
    //  // title: "Print",
    //   title: this.print = this.translationService.translate("Common.Print"),
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     if(row.status == "INACTIVE") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
  ];

  redirectToEdit(row: LabReportModel) {
    this.onLabReportEdit.emit(row);
  }

  refresh() {
    this.tableComponent.refresh();
  }
  deleteItem(row: LabReportModel) {
    var id = row.id;
    this.labReportService.remove(id).then((response) => {
      this.refresh();
      this.formValidationService.showSuccessToast(
        this.translationService.translate("Common.DeleteMsg")
      );
    });
  }

  isGuid(stringToTest) {
    if (stringToTest[0] === "{") {
      stringToTest = stringToTest.substring(1, stringToTest.length - 1);
    }
    var regexGuid =
      /^(\{){0,1}[0-9a-fA-F]{8}\-[0-9a-fA-F]{4}\-[0-9a-fA-F]{4}\-[0-9a-fA-F]{4}\-[0-9a-fA-F]{12}(\}){0,1}$/gi;
    return regexGuid.test(stringToTest);
  }
}

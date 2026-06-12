import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import {
  TableComponent,
  CommonDropdownModel,
  TableColumn,
  TableActionColumn,
  ResourceTranslationService,
  Filter,
  CommonMethod,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { SharedService } from "../../../../services/shared.service";
import { DiagnosisService } from "../../../../services/Diagnosis-service";
import { DiagnosesOrProblemListDetailModel } from "../../../../models/diagnoses-or-problem-list-detail-model";
import { PatientVitalSignRecordingAndReviewingService } from "../../../../../lib/services/patient-vital-sign-recording-and-reviewing-service";
import { DiagnosisDetailService } from "../../../../../lib/services/diagnosis-detail-service";
import { DatePipe } from "@angular/common";

@Component({
  selector: "cpoe-diagnoses-or-problem-list-detail-table",
  templateUrl: "./diagnoses-or-problem-list-detail-table.component.html",
  styleUrls: ["./diagnoses-or-problem-list-detail-table.component.scss"],
})
export class DiagnosesOrProblemListDetailTableComponent
  implements OnInit, OnChanges
{
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;

  @Input()
  tableListName: string = "Diagnoses-Or-Problem-List-Detail-table";
  datasource = new MatTableDataSource<DiagnosesOrProblemListDetailModel>([]);
  selectedId: string = "";
  public filterData: (value: string) => Promise<CommonDropdownModel[]>;
  public filterUrl: string;

  @Input() Diagnosis: any;
  @Input() visitNumberId: string;
  @Input() patientId: string;
  diagnosisData: CommonDropdownModel[] = [];
  filter = new Filter();
  diagnosisName: string = "";
  classification: string = "";
  edit: string = "";

  constructor(
    private diagnosisService: DiagnosisService,
    private router: Router,
    public SharedService: SharedService,
    public translationService: ResourceTranslationService,
    public diagnosisDetailRecordingservice: DiagnosisDetailService,
    public datepipe: DatePipe,
    public common: CommonMethod
  ) {}

  ngOnInit() {
    if (
      this.visitNumberId != undefined &&
      this.visitNumberId != null &&
      this.visitNumberId != ""
    )
      this.prepareDataSource();
  }

  getData() {
    if (this.Diagnosis) {
    } else {
      return;
    }
  }
  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.diagnosisDetailRecordingservice
            .getDiagnosisdetailrecordings(
              filter,
              this.patientId,
              this.visitNumberId,
              ""
            )
            .then((response: any) => {
              if (response.body.length > 0) {
                response.body.forEach((element) => {
                  response.createDate = this.datepipe.transform(
                    new Date(element.createDate),
                    this.common.datepipeFormat
                  );
                });
              }
              resolve(response);
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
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
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];
  // ngOnInit() { }

  // create() {
  //   this.router.navigate(["cpoe/sentencebuilder/create"]);
  // }

  redirectToEdit(row: any) {
    // this.router.navigate(["cpoe/sentencebuilder/edit", row.diagnosisRecordingId]);
  }

  // deleteItem(id: string) {
  //   this.diagnosisService.remove(id).then((response) => {
  //     this.tableComponent.refresh();
  //   });
  // }

  ngOnChanges(change: SimpleChanges) {
    // if (change.visitNumberId && change.visitNumberId.currentValue != undefined)
    //   this.prepareDataSource();
  }
}

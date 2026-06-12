import {
  Component,
  Input,
  OnInit,
  ViewChild,
  Output,
  EventEmitter,
} from "@angular/core";
import {
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  CommonMethod,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { FileManagerListModel } from "../../models/file-manager-list-model";
import { FileManagerService } from "../../services/file-manager-service";
import { DatePipe } from "@angular/common";
import { SharedService } from "../../services/shared.service";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { PatientInfoService } from "../../services/patient-info-service";

@Component({
  selector: "psa-document-list",
  templateUrl: "./document-list.component.html",
  styleUrls: ["./document-list.component.scss"],
})
export class DocumentListComponent implements OnInit {
  @Input() tableListName: string = "Document-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() finalList;
  @Output() onPatientSelect = new EventEmitter<any>();
  datasource = new MatTableDataSource<FileManagerListModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "00000000-0000-0000-0000-000000000000";
  patientData: any;

  constructor(
    private fileManagerService: FileManagerService,
    private router: Router,
    public datepipe: DatePipe,
    public common: CommonMethod,
    public sharedService: SharedService,
    private patientinfoservice: PatientInfoService
  ) {}

  ngOnInit() {
    SwalLoaderUtility.showLoader();
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          var selectedId = this.selectedNameId;
          if (!selectedId) {
            selectedId = "00000000-0000-0000-0000-000000000000";
          }
          this.fileManagerService
            .getfilemanagers(filter, selectedId)
            .then((response: any) => {
              var pateintIds = response.body.map((x) => x.patientId);
              this.BindPatientMasterData(pateintIds).then(() => {
                response.body.forEach((element: FileManagerListModel) => {
                  element.createdAt = this.datepipe.transform(
                    new Date(Date.parse(element.createdAt)),
                    this.common.dateTimepipeFormat
                  );
                  const patientName = this.patientData.find(
                    (x) => x.id === element.patientId
                  );
                  if (patientName) {
                    element.patientName = patientName.displayName;
                  }
                });
                resolve(response);
                setTimeout(() => SwalLoaderUtility.hideLoader(), 500);
              });
            })
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              reject(reason);
            });
        })
    );
  }

  private BindPatientMasterData(patientIds: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getAllPatientListDistinct(patientIds),
      ]).then(function (response: any) {
        current.patientData = response[0];
        resolve();
      });
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "patientName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    SwalLoaderUtility.showLoader();
    this.tableComponent.refresh();
  }

  onRowClick(row: any) {
    console.log("Row clicked:", row);
    SwalLoaderUtility.showLoader();
    const patient = this.patientData.find((x) => x.id === row.patientId);
    console.log("Patient found:", patient);
    if (patient && patient.code) {
      console.log("Fetching patient details for code:", patient.code);
      this.patientinfoservice
        .getPatientregistrationcrno(patient.code)
        .then((response) => {
          console.log("Patient details fetched:", response);
          this.onPatientSelect.emit(response);
          SwalLoaderUtility.hideLoader();
        })
        .catch((error) => {
          console.error("Error fetching patient details:", error);
          SwalLoaderUtility.hideLoader();
        });
    } else {
      console.log("Patient not found or no code available");
      SwalLoaderUtility.hideLoader();
    }
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "download",
      title: "Common.Download",
      click: (row: any) => {
        this.downloadfile(row.filePath, row.name);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  downloadfile(base64String, fileName) {
    const source = base64String;
    const link = document.createElement("a");
    link.href = source;
    link.download = fileName;
    link.click();
  }
}

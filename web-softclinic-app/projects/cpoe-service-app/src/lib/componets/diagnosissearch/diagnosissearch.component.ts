import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import {
  TableComponent,
  CommonDropdownModel,
  TableActionColumn,
  TableColumn,
} from "pck-general-components";
import { Router } from "@angular/router";
import { SharedService } from "../../services/shared.service";
import { DiagnosisService } from "../../services/Diagnosis-service";
import { DiagnosisModel } from "../../models/diagnosis-model";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: "cpoe-diagnosissearch",
  templateUrl: "./diagnosissearch.component.html",
  styleUrls: ["./diagnosissearch.component.css"],
})
export class DiagnosissearchComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  selectedCodeId: string = "";
  freetext: boolean = false;
  modalReference: NgbModalRef;
  terminologyData: any;
  item: DiagnosisModel = new DiagnosisModel();
  @Input() itemProblemDetail;
  @Input() tableListName: string = "Diagnosis-search-list";
  descriptionId: string = "";
  codeid: string = "";
  terminologyId: string = "";
  @Input() isChiefComplainVisible: boolean = false;
  @Output() onDiagnosisSelect = new EventEmitter<any>();
  @Output() onProblemSelect = new EventEmitter<any>();
  @Output() onCancle = new EventEmitter<any>();
  soapnotechiefcomplainsData: any;

  constructor(
    private router: Router,
    private sharedservice: SharedService,
    private diagnosisService: DiagnosisService,
    public modalService: NgbModal
  ) {}

  ngOnInit() {
    this.sharedservice
      .getTerminologyNamespce("", "name,displayName,id")
      .then((response: any) => {
        this.terminologyData = response.value;
      });
    this.prepareDataSource();
  }
  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.descriptionId;
          if (this.isChiefComplainVisible) {
            this.BindMasterDataChief().then(() => {
              this.diagnosisService
                .getDiagnosisList(
                  filter,
                  selectedId,
                  this.terminologyId,
                  this.freetext
                )
                .then((response: any) => {
                  var copie = [];
                  // this.soapnotechiefcomplainsData.forEach(element => {
                  //   if (element.displayName != null && element.name != null) {
                  //     element.description = element.displayName;
                  //     element.code = element.code;
                  //     element.moduleName = "ChiefComplaint";
                  //     copie.push(element);
                  //   }
                  // });
                  response.body.forEach((element: DiagnosisModel) => {
                    const terminologyName = this.terminologyData.find(
                      (x) => x.id === element.terminologyId
                    );
                    if (terminologyName) {
                      element.terminologyName = terminologyName.displayName;
                    }
                    //   element.moduleName = "Dignosis";
                    // copie.push(element);
                  });
                  resolve(response);
                })
                .catch((reason) => {
                  reject(reason);
                });
            });
          } else {
            this.BindMasterData().then(() => {
              this.diagnosisService
                .getDiagnosisList(
                  filter,
                  selectedId,
                  this.terminologyId,
                  this.freetext
                )
                .then((response: any) => {
                  response.body.forEach((element: DiagnosisModel) => {
                    const terminologyName = this.terminologyData.find(
                      (x) => x.id === element.terminologyId
                    );
                    if (terminologyName) {
                      element.terminologyName = terminologyName.displayName;
                    }
                  });
                  resolve(response);
                })
                .catch((reason) => {
                  reject(reason);
                });
            });
          }
        })
    );
  }
  private BindMasterDataChief(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        (!current.terminologyData || current.terminologyData.length == 0,
        !current.soapnotechiefcomplainsData ||
          current.soapnotechiefcomplainsData.length == 0)
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getTerminologyNamespce("", "name,displayName,id"),
          //  this.sharedservice.fetchOdatasoapnotechiefcomplains("", "id,name,code,displayName")
        ]).then(function (response: any) {
          current.terminologyData = response[0].value;
          current.terminologyData.forEach((element) => {
            element.displayName = element.displayName;
            element.name = element.name;
          });
          // current.soapnotechiefcomplainsData = response[1].value;
          // current.soapnotechiefcomplainsData.forEach(element => {
          //   element.displayName = element.displayName;
          //   element.name = element.name;
          // });
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        (!current.terminologyData || current.terminologyData.length == 0,
        !current.soapnotechiefcomplainsData ||
          current.soapnotechiefcomplainsData.length == 0)
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getTerminologyNamespce("", "name,displayName,id"),
        ]).then(function (response: any) {
          current.terminologyData = response[0].value;
          current.terminologyData.forEach((element) => {
            element.displayName = element.displayName;
            element.name = element.name;
          });
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "description") {
      if (selectedColumn) this.descriptionId = selectedColumn.id;
      else this.descriptionId = "";
    }
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "terminologyName") {
      if (selectedColumn) this.terminologyId = selectedColumn.id;
      else this.terminologyId = "";
    }

    this.tableComponent.refresh();
  }
  public actionColumns: TableColumn[] = [
    {
      label: "Diagnosissearch.Term",
      name: "Term",
      orderBy: "Term",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Code",
      name: "Code",
      orderBy: "Code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Diagnosissearch.Terminology",
      name: "Terminology",
      orderBy: "Terminology",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  onItemSelect(row: any) {
    this.onDiagnosisSelect.emit(row);
    this.onProblemSelect.emit(row);
  }
  // onProblemSelect(row: any) {
  //   this.onProblemSelection.emit(row);
  // }

  // public addDiagnosisOnClick(content) {
  //   this.modalReference = this.modalService.open(content, {
  //     size: "xl",
  //   });
  //   this.modalReference.result.then(() => { console.log('When user closes'); }, () => {
  //   });
  // }

  modalClose(content, action) {
    this.modalReference.close(content);
  }

  CallBackOnCancel(event) {
    this.modalReference.close();
  }

  CallBackOnSubmit(event) {
    this.onDiagnosisSelect.emit(event);
    this.onProblemSelect.emit(event);
    this.modalReference.close();
  }
}

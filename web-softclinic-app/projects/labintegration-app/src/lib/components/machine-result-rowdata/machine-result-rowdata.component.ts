import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  InlineEditableTableComponent,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { MachineRowDatalogModel } from "../../models/machine-row-datalog";
import { MachineRowDatalogService } from "../../services/machine-row-datalog";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "lab-machine-result-rowdata",
  templateUrl: "./machine-result-rowdata.component.html",
  styleUrls: ["./machine-result-rowdata.component.scss"],
})
export class MachineResultRowdataComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Machine-Result-Rowdata-list";
  @ViewChild("MachineResultRowdata", { static: true })
  private childTableComponent: InlineEditableTableComponent;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  machineTypeData: CommonDropdownModel[] = [];
  MachineResultLog: CommonDropdownModel[] = [];
  item: any = [];

  hide: boolean = false;
  view: string = "";
  step: any;

  constructor(
    public machineRowDatalogService: MachineRowDatalogService,
    public sharedService: SharedService,
    private router: Router,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit(): void {
    this.prepareDataSource();
    this.bindcompo();
  }
  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.machineRowDatalogService
            .getmachineRowDatalogs(filter, selectedId, this.selectedNameId)
            .then((response: any) => {
              this.BindMasterData().then(() => {
                response.body.forEach((element: MachineRowDatalogModel) => {
                  const MachineType = this.machineTypeData.find(
                    (x) => x.id === element.machineTypeId
                  );

                  if (MachineType) {
                    element.machineTypeDisplay = MachineType.displayName;
                  }
                });
                resolve(response);
              });
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getMachineTypeList("", ""),
        this.sharedService.getMachineResultLogfetchodata("", ""),
      ]).then(function (response) {
        current.machineTypeData = response[0].value;
        current.MachineResultLog = response[1].value;
        resolve();
      });
    });
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "",
      title: "Common.View",
      // title: this.view = this.translationService.translate("Common.View"),
      click: (row: any) => {
        this.redirectToEdit(this.hide, row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  redirectToEdit(hide, row) {
    this.hide = !this.hide;
    this.getChild(row.machineTypeId);
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "machineType") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }

  getChild(id) {
    this.sharedService
      .getMachineResultLogfetchodata(
        " machineTypeId eq " + id,
        "splitText,resultValue"
      )
      .then((respone: any) => {
        this.item = respone;
        this.childTableComponent.refresh();
      });

    // this.sharedService.getMachineResultLogfetchodata("sampleno eq '" + sampleNo + "'", "splitText,resultValue").then((respone: any) => {
    //         this.item = respone;
    //       this.childTableComponent.refresh();
    //      });
  }

  public bindcompo() {
    this.childTableComponent.bind(
      () =>
        new Promise((resolve, reject) => {
          resolve(this.item);
        })
    );
    this.childTableComponent.refresh();
  }
  setStep(index: number) {
    this.step = index;
  }
}

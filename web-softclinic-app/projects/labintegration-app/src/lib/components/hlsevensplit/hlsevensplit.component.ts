import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  TableComponent,
  TableActionColumn,
} from "pck-general-components";
import { HL7ResultSplit, hlsevensplitModel } from "../../models/hlsevensplit";
import { HlsevensplitService } from "../../services/hlsevensplit-service";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "lab-hlsevensplit",
  templateUrl: "./hlsevensplit.component.html",
  styleUrls: ["./hlsevensplit.component.scss"],
})
export class HlsevensplitComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Hlsevensplit-list";
  selectedCodeId: string = "";
  selectedNameId: string = "";

  item: hlsevensplitModel = new hlsevensplitModel();

  HL7Result: HL7ResultSplit = new HL7ResultSplit();

  edit: string = "";
  machineTypeData: CommonDropdownModel[] = [];

  constructor(
    private router: Router,
    public hlsevensplitService: HlsevensplitService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService
  ) {}

  ngOnInit(): void {
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.hlsevensplitService
            .getHlsevensplits(filter, selectedId, this.selectedNameId)
            .then((response: any) => {
              this.BindMasterData().then(() => {
                response.body.forEach((element: hlsevensplitModel) => {
                  const MachineType = this.machineTypeData.find(
                    (x) => x.id === element.machineTypeId
                  );

                  if (MachineType) {
                    element.machineTypeId = MachineType.displayName;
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

      Promise.all<any>([this.sharedService.getMachineTypeList("", "")]).then(
        function (response) {
          current.machineTypeData = response[0].value;
          resolve();
        }
      );
    });
  }

  create() {
    this.router.navigate(["labintegration/hlsevensplit/create"]);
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

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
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

  redirectToEdit(row: hlsevensplitModel) {
    this.router.navigate(["labintegration/hlsevensplit/edit", row.id]);
  }

  deleteItem(id: string) {
    this.hlsevensplitService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}

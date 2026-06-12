import { Component, Input, OnInit, ViewChild } from "@angular/core";
import {
  TableComponent,
  CommonDropdownModel,
  TableColumn,
  TableActionColumn,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { PatientAllergyModel } from "../../../models/patient-allergy-model";
import { Router } from "@angular/router";
import { PatientAllergyService } from "../../../services/patient-allergy-service";
import { SharedService } from "../../../services/shared.service";
@Component({
  selector: "cpoe-allergen-search",
  templateUrl: "./allergen-search.component.html",
  styleUrls: ["./allergen-search.component.scss"],
})
export class AllergenSearchComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "AllergenSearch-list";

  datasource = new MatTableDataSource<PatientAllergyModel>([]);
  selectedId: string = "";
  public filterData: (value: string) => Promise<CommonDropdownModel[]>;
  public filterUrl: string;

  //define column name variable
  selectedAllergen: string = "";
  selectedReactions: string = "";
  selectedCategory: string = "";
  selectedStatus: string = "";
  selectedSeverity: string = "";

  HasMasterDataAlreadyFetched: boolean = false;
  ParameterTypeData: CommonDropdownModel[] = [];
  edit: string = "";

  constructor(
    private PatientAllergyService: PatientAllergyService,
    private router: Router,
    public SharedService: SharedService,
    public common: CommonMethod,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }
  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedAllergen
            ? this.selectedAllergen
            : this.selectedReactions;
          this.PatientAllergyService.getpatientAllergymasters(
            filter,
            selectedId
          )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: PatientAllergyModel) => {
                    const allergenTemp = this.ParameterTypeData.find(
                      (x) => x.id === element.allergen
                    );
                    if (allergenTemp) {
                      element.allergen = allergenTemp.displayName;
                    }
                    const reactionsTemp = this.ParameterTypeData.find(
                      (x) => x.id === element.reactions
                    );
                    if (reactionsTemp) {
                      element.reactions = reactionsTemp.displayName;
                    }
                    const allergyCategoryTemp = this.ParameterTypeData.find(
                      (x) => x.id === element.allergyCategory
                    );
                    if (reactionsTemp) {
                      element.allergyCategory = allergyCategoryTemp.displayName;
                    }
                    const statusTemp = this.ParameterTypeData.find(
                      (x) => x.id === element.status
                    );
                    if (reactionsTemp) {
                      element.status = statusTemp.displayName;
                    }
                    const severityTemp = this.ParameterTypeData.find(
                      (x) => x.id === element.severity
                    );
                    if (reactionsTemp) {
                      element.severity = severityTemp.displayName;
                    }
                  });
                  resolve(response);
                })
                .catch((reason) => {
                  reject(reason);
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
      if (!current.HasMasterDataAlreadyFetched) {
        Promise.all<PatientAllergyModel[]>([
          // this.SharedService.fetch_Enum_From_CPOEService("VitalSignParameterTypes")
          this.PatientAllergyService.getAllergymasterByPatientIdVisitNumber(
            "5b896eaf-25d5-48e1-b724-63fc738ff0cc",
            "00004"
          ),
        ]).then(function (response: any) {
          current.ParameterTypeData = response[0];
          resolve();
          current.HasMasterDataAlreadyFetched = true;
        });
      } else {
        resolve();
      }
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "allergen") {
      if (selectedColumn) this.selectedAllergen = selectedColumn.name;
      else this.selectedAllergen = "";
    }
    if (event.columnName === "reactions") {
      if (selectedColumn) this.selectedReactions = selectedColumn.name;
      else this.selectedReactions = "";
    }
    if (event.columnName === "allergyCategory") {
      if (selectedColumn) this.selectedCategory = selectedColumn.name;
      else this.selectedCategory = "";
    }
    if (event.columnName === "status") {
      if (selectedColumn) this.selectedStatus = selectedColumn.name;
      else this.selectedStatus = "";
    }
    if (event.columnName === "severity") {
      if (selectedColumn) this.selectedSeverity = selectedColumn.id;
      else this.selectedSeverity = "";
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
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  create() {
    this.router.navigate(["cpoe/vitalmaster/create"]);
  }

  redirectToEdit(row: PatientAllergyModel) {
    this.router.navigate(["cpoe/vitalmaster/edit", row.id]);
  }

  deleteItem(id: string) {
    this.PatientAllergyService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}

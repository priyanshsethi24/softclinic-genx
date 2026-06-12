import {
  Component,
  OnInit,
  ViewChild,
  TemplateRef,
  Input,
} from "@angular/core";
import {
  SCTableComponent,
  DataSource,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { Router } from "@angular/router";
import { PatientprefixService } from "../../services/patientprefix-service";
import { PatientprefixModel } from "../../models/patientprefix-model";
import { MatTableDataSource } from "@angular/material/table";
import { SharedService } from "../../services/shared.service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
@Component({
  selector: "psa-patientprefixs",
  templateUrl: "./patientprefixs.component.html",
  styleUrls: ["./patientprefixs.component.scss"],
})
export class PatientprefixsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Patientprefix-list";

  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  datasource = new MatTableDataSource<PatientprefixModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedTypeId: string = "";
  selectedAppGenId: string = "";
  RelationType: CommonDropdownModel[] = [];
  ApplicableGenderData: CommonDropdownModel[] = [];
  PrefixTypeData: CommonDropdownModel[] = [];
  HasMasterDataAlreadyFetched: boolean = false;
  edit: string = "";
  prefixId: string;
  modalReference: NgbModalRef;
  constructor(
    public translationService: ResourceTranslationService,
    private patientPrefixService: PatientprefixService,
    private sharedService: SharedService,
    public common: CommonMethod,
    private commonmethod: CommonMethod,
    private router: Router // private translationService: TranslationService, // private translation: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.HasMasterDataAlreadyFetched) {
        Promise.all<CommonDropdownModel[]>([
          this.patientPrefixService.fetch_Enum("Gender"),
          this.patientPrefixService.fetch_Enum("PrefixType"),
          this.sharedService.geRelationList("", ""),
        ]).then(function (response: any) {
          current.ApplicableGenderData = response[0];
          current.PrefixTypeData = response[1];
          current.RelationType = response[2].value;
          resolve();
          current.HasMasterDataAlreadyFetched = true;
        });
      } else {
        resolve();
      }
    });
  }
  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.patientPrefixService
            .getPatientprefixs(
              filter,
              selectedId,
              this.selectedTypeId,
              this.selectedAppGenId
            )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: PatientprefixModel) => {
                    const relationType = this.RelationType.find(
                      (x) => x.id === element.relationship
                    );
                    if (relationType) {
                      element.relation = relationType.displayName;
                    }

                    const PrefixType = this.PrefixTypeData.find(
                      (x) => x.id === element.prefixType
                    );
                    if (PrefixType) {
                      element.prefixType = PrefixType.displayName;
                    }

                    const ApplicableGender = this.ApplicableGenderData.find(
                      (x) => x.id === element.applicableGender
                    );
                    if (ApplicableGender) {
                      element.applicableGender = ApplicableGender.displayName;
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
  // private BindMasterData(): Promise<void> {
  //   return new Promise((resolve, reject) => {
  //     let current = this;
  //     if(//       !current.RelationType ||
  //       current.RelationType.length == 0
  //     ) {
  //       Promise.all<CommonDropdownModel[], CommonDropdownModel[]>([
  //         this.patientPrefixService.getrelationlist(),
  //         this.patientPrefixService.getrelationlist(),
  //       ]).then(function (response: any) {
  //         current.RelationType = response[0].value;
  //         resolve();
  //       });
  //     } else {
  //       resolve();
  //     }
  //   });
  // }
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
    if (event.columnName === "prefixType") {
      if (selectedColumn) this.selectedTypeId = selectedColumn.id;
      else this.selectedTypeId = "";
    }
    if (event.columnName === "applicableGender") {
      if (selectedColumn) this.selectedAppGenId = selectedColumn.id;
      else this.selectedAppGenId = "";
    }
    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Common.Code",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "PatientPrefix.prefixType",
      name: "prefixType",
      orderBy: "prefixType",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Gender",
      name: "applicableGender",
      orderBy: "applicableGender",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "PatientPrefix.Relationship",
      name: "relationship",
      orderBy: "relationship",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "statusString",
      orderBy: "status",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
  ];
  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      // title: "Edit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    // {
    //   icon: "delete",
    //   // title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    //   click: (row: any) => {
    //     this.deleteItem(row.id);
    //   },
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
    // {
    //   icon: "print",
    //  // title: "Print",
    //   title: this.print = this.translationService.translate("Common.Print"),
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
  ];
  // ngOnInit() { }

  create() {
    //this.router.navigate(["patient/patient-prefix/create"]);
    this.prefixId = "";
    this.Modalpopup();
  }

  redirectToEdit(row: PatientprefixModel) {
    //this.router.navigate(["patient/patient-prefix/edit", row.id]);
    this.prefixId = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.patientPrefixService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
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
    this.tableComponent.refresh();
  }
}

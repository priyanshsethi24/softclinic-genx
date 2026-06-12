import { TemplatesectionService } from "./../../services/templatesection-service";
import { TemplatesectionModel } from "./../../models/templatesection-model";

import {
  Component,
  HostListener,
  OnInit,
  ViewChild,
  ElementRef,
  AfterViewInit,
  Input,
} from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { DomSanitizer } from "@angular/platform-browser";
import { Router } from "@angular/router";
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
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "cpoe-tempaletsection",
  templateUrl: "./tempaletsection.component.html",
  styleUrls: ["./tempaletsection.component.scss"],
})
export class TempaletsectionComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Templatesection-list";
  datasource = new MatTableDataSource<TemplatesectionModel>([]);

  HasMasterDataAlreadyFetched: boolean = false;

  sectiontypeContainerdata: CommonDropdownModel[];
  sectionTypeNamedata: CommonDropdownModel[];
  soapTypeNamedata: CommonDropdownModel[];

  sectionTypeID: string = "";
  soaptypeID: string = "";
  ContainertypeID: string = "";

  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  isApiInProgress: boolean = false;

  constructor(
    private router: Router,
    private sanitizer: DomSanitizer,
    private templatesectionService: TemplatesectionService,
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
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.templatesectionService
            .getAllTemplatesections(
              filter,
              selectedId,
              this.sectionTypeID,
              this.soaptypeID,
              this.ContainertypeID
            )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: TemplatesectionModel) => {
                    const sectiontypeContainerName =
                      this.sectiontypeContainerdata.find(
                        (x) => x.id === element.sectiontypeContainer
                      );
                    if (sectiontypeContainerName) {
                      element.sectiontypeContainer =
                        sectiontypeContainerName.displayName;
                    }

                    const sectionTypeName = this.sectionTypeNamedata.find(
                      (x) => x.id === element.sectionType
                    );

                    if (sectionTypeName) {
                      element.sectionType = sectionTypeName.displayName;
                    }

                    const soapTypeName = this.soapTypeNamedata.find(
                      (x) => x.id === element.soapType
                    );

                    if (soapTypeName) {
                      element.soapType = soapTypeName.displayName;
                    }
                  });
                  SwalLoaderUtility.hideLoader();
                  this.isApiInProgress = false;
                  resolve(response);
                })
                .catch((reason) => {
                  SwalLoaderUtility.hideLoader();
                  this.isApiInProgress = false;
                  reject(reason);
                });
            })
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              reject(reason);
            });
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.HasMasterDataAlreadyFetched) {
        Promise.all<CommonDropdownModel[]>([
          this.templatesectionService.fetch_Enum("SectiontypeContainer"),
          this.templatesectionService.fetch_Enum("SectionType"),
          this.templatesectionService.fetch_Enum("SoapType"),
        ]).then(function (response: any) {
          current.sectiontypeContainerdata = response[0];
          current.sectionTypeNamedata = response[1];
          current.soapTypeNamedata = response[2];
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
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "sectionType") {
      if (selectedColumn) this.sectionTypeID = selectedColumn.id;
      else this.sectionTypeID = "";
    }

    if (event.columnName === "sectiontypeContainer") {
      if (selectedColumn) this.ContainertypeID = selectedColumn.id;
      else this.ContainertypeID = "";
    }

    if (event.columnName === "soapType") {
      if (selectedColumn) this.soaptypeID = selectedColumn.id;
      else this.soaptypeID = "";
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
      label: "Common.Name",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "statusString",
      orderBy: "status",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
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
  ];

  create() {
    this.router.navigate(["cpoe/tempatesectionmaster/create"]);
  }

  redirectToEdit(row: TemplatesectionModel) {
    this.router.navigate(["cpoe/tempatesectionmaster/edit", row.id]);
  }

  deleteItem(id: string) {
    this.templatesectionService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      this.create();
    }
  }
}

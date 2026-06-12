import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { OrganisationModel } from "../../models/organisation-model";
import { OrganisationService } from "../../services/organisation-service";
import { SharedService } from "../../services/shared.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "acc-list-organisation",
  templateUrl: "./list-organisation.component.html",
  styleUrls: ["./list-organisation.component.css"],
})
export class ListOrganisationComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  item: OrganisationModel;
  organisationTypeData: CommonDropdownModel[] = [];
  selectedCodeId: string;
  isApiInProgress: boolean = false;
  @Input() tableListName: string = "Organisation-list";
  constructor(
    public commonmethod: CommonMethod,
    private router: Router,
    public organisationService: OrganisationService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService
  ) {}

  ngOnInit(): void {
    this.prepareDataSource();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "visibility",
      title: "Common.View",
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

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
          const selectedId = this.selectedCodeId;
          this.organisationService
            .getOrganisationList(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: OrganisationModel) => {
                    const orgtype = this.organisationTypeData.find(
                      (x) => x.id === element.organisationType
                    );
                    if (orgtype) {
                      element.organisationTypeName = orgtype.displayName;
                    }
                  });
                  this.isApiInProgress = false;
                  SwalLoaderUtility.hideLoader();
                  resolve(response);
                })
                .catch((reason) => {
                  this.isApiInProgress = false;
                  SwalLoaderUtility.hideLoader();
                  reject(reason);
                });
            })
            .catch((reason) => {
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
              reject(reason);
            });
        })
    );
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    this.tableComponent.refresh();
  }

  create() {
    this.item = new OrganisationModel();
    this.router.navigate(["accounts/organisationlist/create"]);
  }

  redirectToEdit(row: OrganisationModel) {
    this.router.navigate(["accounts/organisationlist/edit", row.id]);
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getOrganizationType("", ""),
      ]).then(function (response: any) {
        current.organisationTypeData = response[0].value;
        resolve();
      });
    });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    // Alt+Shift+A: Add New
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      event.stopPropagation();
      this.create();
      return;
    }

    // Alt+Shift+F: Focus on search box
    if (event.altKey && event.shiftKey && event.code === 'KeyF') {
      event.preventDefault();
      event.stopPropagation();
      const searchInput = document.querySelector('input[placeholder*="Search"], input[placeholder*="search"], input.form-control, input[type="search"]') as HTMLInputElement;
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
      return;
    }

    // Ctrl+S: Refresh/Search
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.tableComponent.refresh();
      return;
    }

    // Alt+Shift+X: Cancel
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.router.navigate(['accounts/organisationlist']);
      return;
    }

    // Escape: Close/Back
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.router.navigate(['accounts/organisationlist']);
      return;
    }
  }
}

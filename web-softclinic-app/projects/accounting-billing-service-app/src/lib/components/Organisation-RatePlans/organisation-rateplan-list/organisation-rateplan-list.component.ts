import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { NgbTypeahead } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonMethod,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
// import { RatePlanDefinitionModel } from '../../../models/reteplan-definition-model';
// import { RatePlanService } from '../../../services/rateplan.service';
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { DatePipe } from "@angular/common";
import { OrganisationRatePlanDefinitionModel } from "../../../models/organisation-rateplan-definition-model";
import { OrganisationRatePlanService } from "../../../services/organisation-rateplan-service";

@Component({
  selector: "acc-organisation-rateplan-list",
  templateUrl: "./organisation-rateplan-list.component.html",
  styleUrls: ["./organisation-rateplan-list.component.scss"],
})
export class OrganisationRateplanListComponent implements OnInit {
  isApiInProgress: boolean = false;
  @ViewChild("instance", { static: true }) instance: NgbTypeahead;
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  faPlus = faPlus;
  customLargeWidth = "650px";
  rateplanListformGroup: FormGroup;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  itemRatePlan: OrganisationRatePlanDefinitionModel;
  @Input() tableListName: string = "Organisation-RatePlan-list";

  constructor(
    private router: Router,
    public translationService: ResourceTranslationService,
    public organisationRatePlanService: OrganisationRatePlanService,
    public datepipe: DatePipe,
    public commonmethod: CommonMethod
  ) {}

  ngOnInit(): void {
    this.itemRatePlan = new OrganisationRatePlanDefinitionModel();
    this.prepareDataSource();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      // title: this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    // {
    //   icon: "delete",
    //   title: "Common.Remove",
    //   // title: this.translationService.translate("Common.Delete"),
    //   click: (row: any) => {
    //     this.deleteItem(row)
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
  ];

  onFilterSelect(event: any) {
    const selectedColumn =
      event.selected as OrganisationRatePlanDefinitionModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "status") {
      if (selectedColumn) this.selectedStatus = selectedColumn.id;
      else this.selectedStatus = "";
    }

    this.tableComponent.refresh();
  }

  addorganisationrateplan() {
    this.router.navigate(["accounts/organisation-rateplan-list/create"]);
  }

  redirectToEdit(row: OrganisationRatePlanDefinitionModel) {
    this.itemRatePlan = new OrganisationRatePlanDefinitionModel();
    this.itemRatePlan.id = row.id;
    this.router.navigate(["accounts/organisation-rateplan-list/edit/", row.id]);
  }

  deleteItem(row: OrganisationRatePlanDefinitionModel) {
    var confirmText = this.translationService.translate("Common.AreYouSure");
    Swal.fire({
      title: "Warning",
      text: confirmText,
      icon: "question",
      cancelButtonText: "<label>No</label>",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes Delete",
    }).then((result) => {
      if (result.value) {
        var id = row.id;
        this.organisationRatePlanService.remove(id).then(() => {
          this.tableComponent.refresh();
        });
      }
    });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      event.stopPropagation();
      this.addorganisationrateplan();
      return;
    }
  }

  prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }

          this.isApiInProgress = true;

          SwalLoaderUtility.showLoader();

          const selectedId =
            this.selectedCodeId || this.selectedNameId || this.selectedStatus;

          this.organisationRatePlanService
            .getRatePlans(filter, selectedId)
            .then(
              (response: any) => {
                response.body.forEach(
                  (element: OrganisationRatePlanDefinitionModel) => {
                    element.effectiveStartDate = this.datepipe.transform(
                      new Date(Date.parse(element.effectiveStartDate)),
                      this.commonmethod.datepipeFormat
                    );
                    element.endDate = this.datepipe.transform(
                      new Date(Date.parse(element.endDate)),
                      this.commonmethod.datepipeFormat
                    );
                  }
                );

                SwalLoaderUtility.hideLoader();
                this.isApiInProgress = false;
                resolve(response);
              },
              (error) => {
                SwalLoaderUtility.hideLoader();
                this.isApiInProgress = false;
                reject(error);
              }
            );
        })
    );

    this.tableComponent.refresh();
  }
}

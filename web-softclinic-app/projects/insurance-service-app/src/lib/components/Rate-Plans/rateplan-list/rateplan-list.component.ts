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
import { RatePlanDefinitionModel } from "../../../models/reteplan-definition-model";
import { RatePlanService } from "../../../services/rateplan.service";
import { SafeDateFormatter } from "common-service-app";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { DatePipe } from "@angular/common";

@Component({
  selector: "ins-rateplan-list",
  templateUrl: "./rateplan-list.component.html",
  styleUrls: ["./rateplan-list.component.scss"],
})
export class RateplanListComponent implements OnInit {
  @Input() tableListName: string = "Rate-Plan-list";
  @ViewChild("instance", { static: true }) instance: NgbTypeahead;
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  faPlus = faPlus;
  customLargeWidth = "650px";
  rateplanListformGroup: FormGroup;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  itemRatePlan: RatePlanDefinitionModel;

  constructor(
    private router: Router,
    public translationService: ResourceTranslationService,
    public ratplanService: RatePlanService,
    public datepipe: DatePipe,
    public commonmethod: CommonMethod
  ) {}

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      this.addrateplan();
    }
  }

  ngOnInit(): void {
    this.itemRatePlan = new RatePlanDefinitionModel();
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
    {
      icon: "delete",
      title: "Common.Remove",
      // title: this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as RatePlanDefinitionModel;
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

  addrateplan() {
    this.router.navigate(["insurance/rate-plans/create"]);
  }

  redirectToEdit(row: RatePlanDefinitionModel) {
    this.itemRatePlan = new RatePlanDefinitionModel();
    this.itemRatePlan.id = row.id;
    this.router.navigate(["insurance/rate-plans/edit/", row.id]);
  }

  deleteItem(row: RatePlanDefinitionModel) {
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
        this.ratplanService.remove(id).then(() => {
          this.tableComponent.refresh();
        });
      }
    });
  }

  prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId =
            this.selectedCodeId || this.selectedNameId || this.selectedStatus;
          this.ratplanService
            .getRatePlans(filter, selectedId)
            .then((response: any) => {
              response.body.forEach((element: RatePlanDefinitionModel) => {
                element.effectiveStartDate = SafeDateFormatter.format(
                  this.datepipe,
                  element.effectiveStartDate,
                  this.commonmethod.datepipeFormat
                );
                element.endDate = SafeDateFormatter.format(
                  this.datepipe,
                  element.endDate,
                  this.commonmethod.datepipeFormat
                );
                resolve(response);
              });
            });
        })
    );
    this.tableComponent.refresh();
  }
}

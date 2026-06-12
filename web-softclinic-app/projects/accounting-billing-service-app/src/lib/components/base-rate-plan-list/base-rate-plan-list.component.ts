import { DatePipe } from "@angular/common";
import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { NgbTypeahead } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { BaseRateplanModel } from "../../models/baserateplan-model";
import { BaseRateplanService } from "../../services/baserateplan-service";

@Component({
  selector: "acc-base-rate-plan-list",
  templateUrl: "./base-rate-plan-list.component.html",
  styleUrls: ["./base-rate-plan-list.component.scss"],
})
export class BaseRatePlanListComponent implements OnInit {
  @Input() tableListName: string = "Base-Rate-Plan-list";
  @ViewChild("instance", { static: true }) instance: NgbTypeahead;
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  faPlus = faPlus;
  customLargeWidth = "650px";
  rateplanListformGroup: FormGroup;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  item: BaseRateplanModel;

  constructor(
    private router: Router,
    public translationService: ResourceTranslationService,
    private baseRateplanService: BaseRateplanService,
    public datepipe: DatePipe,
    public commonmethod: CommonMethod
  ) {}

  ngOnInit(): void {
    this.item = new BaseRateplanModel();
    this.prepareDataSource();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: this.translationService.translate("Common.Edit"),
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
    //   title: this.translationService.translate("Common.Remove"),
    //   click: (row: any) => {
    //     this.deleteItem(row)
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
  ];

  redirectToEdit(row: BaseRateplanModel) {
    this.item = new BaseRateplanModel();
    this.item.id = row.id;
    this.router.navigate(["accounts/rate-tariffs/edit/", row.id]);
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
    if (event.columnName === "status") {
      if (selectedColumn) this.selectedStatus = selectedColumn.id;
      else this.selectedStatus = "";
    }
    this.tableComponent.refresh();
  }

  addrateplan() {
    this.router.navigate(["accounts/rate-tariffs/create"]);
  }

  deleteItem(row: BaseRateplanModel) {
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
        this.baseRateplanService.remove(id).then(() => {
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
          this.baseRateplanService
            .getbaseRateplan(filter, selectedId)
            .then((response: any) => {
              response.body.forEach((element: BaseRateplanModel) => {
                element.startDate = this.datepipe.transform(
                  new Date(Date.parse(element.startDate)),
                  this.commonmethod.datepipeFormat
                );
                element.endDate = this.datepipe.transform(
                  new Date(Date.parse(element.endDate)),
                  this.commonmethod.datepipeFormat
                );
                resolve(response);
              });
            });
        })
    );
    this.tableComponent.refresh();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      event.stopPropagation();
      this.addrateplan();
      return;
    }
    if (event.altKey && event.shiftKey && event.code === 'KeyF') {
      event.preventDefault();
      event.stopPropagation();
      const searchInput = document.querySelector('input[placeholder*="Search"], input[placeholder*="search"], input.form-control, input[type="search"]') as HTMLInputElement;
      if (searchInput) { searchInput.focus(); searchInput.select(); }
      return;
    }
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.tableComponent.refresh();
      return;
    }
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.router.navigate(['accounts/rate-tariffs']);
      return;
    }
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.router.navigate(['accounts/rate-tariffs']);
      return;
    }
  }
}

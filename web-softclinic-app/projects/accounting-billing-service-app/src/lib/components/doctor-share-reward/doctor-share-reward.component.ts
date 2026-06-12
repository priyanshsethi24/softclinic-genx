import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { DoctorShareRewardService } from "../../services/doctor-share-reward-service";
import { Router } from "@angular/router";
import { MatTableDataSource } from "@angular/material/table";
import { DoctorShareRewardModel } from "../../models/doctor-share-reward-model";
import { SharedService } from "../../services/shared.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "acc-doctor-share-reward",
  templateUrl: "./doctor-share-reward.component.html",
  styleUrls: ["./doctor-share-reward.component.css"],
})
export class DoctorShareRewardComponent implements OnInit {
  isApiInProgress: boolean = false;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<DoctorShareRewardModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  shortName: string = "";
  edit: string = "";
  delete: string = "";
  @Input() tableListName: string = "Doctor-Share-Reward-list";
  facilityData: any;
  doctorData: any;
  doctorTypeData: any;

  constructor(
    private doctorShareRewardService: DoctorShareRewardService,
    private router: Router,
    public translationService: ResourceTranslationService,
    public sharedService: SharedService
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
          this.doctorShareRewardService
            .getdoctorShareRewards(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData().then(() => {
                response.body.forEach((element) => {
                  const facilityList = this.facilityData.find(
                    (x) => x.id === element.facilityId
                  );
                  element.facilityName = facilityList
                    ? facilityList.displayName
                    : "";

                  const doctorList = this.doctorData.find(
                    (x) => x.id === element.doctorId
                  );
                  element.doctorName = doctorList ? doctorList.displayName : "";

                  const doctorTypeList = this.doctorTypeData.find(
                    (x) => x.id === element.doctorTypeId
                  );
                  element.doctorTypeName = doctorTypeList
                    ? doctorTypeList.displayName
                    : "";
                });
                this.isApiInProgress = false;
                SwalLoaderUtility.hideLoader();
                resolve(response);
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

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.facilityData ||
        current.facilityData.length == 0 ||
        !current.doctorData ||
        current.doctorData.length == 0 ||
        !current.doctorTypeData ||
        current.doctorTypeData.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedService.getFacilityList("", ""),
          this.sharedService.geConsultingDoctorList(),
          this.sharedService.getDoctorTypeList(
            "EmployeeCategoryId eq 'DOCTOR'",
            ""
          ),
        ]).then(function (response: any) {
          current.facilityData = response[0].value;
          current.doctorData = response[1];
          current.doctorTypeData = response[2].value;
          resolve();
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
    if (event.columnName === "shortName") {
      if (selectedColumn) this.shortName = selectedColumn.name;
      else this.shortName = "";
    }
    if (event.columnName === "statusString") {
      if (selectedColumn) this.selectedStatus = selectedColumn.name;
      else this.selectedStatus = "";
    }
    this.tableComponent.refresh();
  }
  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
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
    this.router.navigate(["accounts/doctor-share-reward/create"]);
  }

  redirectToEdit(row: DoctorShareRewardModel) {
    this.router.navigate(["accounts/doctor-share-reward/edit", row.id]);
  }

  deleteItem(id: string) {
    this.doctorShareRewardService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      event.stopPropagation();
      this.create();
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
      this.router.navigate(['accounts/doctor-share-reward']);
      return;
    }
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.router.navigate(['accounts/doctor-share-reward']);
      return;
    }
  }
}

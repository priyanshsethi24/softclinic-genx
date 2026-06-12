import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  HostListener,
} from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { LocationService } from "../../services/location-service";

import {
  CommonDropdownModel,
  FormValidationService,
  ResourceTranslationService,
  MatSelectComponent,
} from "pck-general-components";
import { LocationModel } from "../../models/location-model";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "cmn-locations-detail",
  templateUrl: "./location-detail.component.html",
  styleUrls: ["./location-detail.component.scss"],
})
export class LocationDetailComponent implements OnInit {
  @ViewChild("LocationTypeList", { static: true })
  private LocationTypeListComponent: MatSelectComponent;
  @ViewChild("LocationDataList", { static: true })
  private LocationDataListComponent: MatSelectComponent;
  LocationList: any = [];
  facilityName: string;
  errorMessage: string = "";
  @Input() item: LocationModel;
  @Output() closeModal = new EventEmitter<any>();
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    LocationTypeId: new FormControl("", Validators.required),
    ParentLocationId: new FormControl(null),
    Status: new FormControl(null),
  });

  submitted = false;
  module: string = "LOCATIONS";
  isParentRequired: boolean = false;
  storeDisabled: boolean = true;

  constructor(
    private locationService: LocationService,
    private router: Router,
    private route: ActivatedRoute,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService
  ) { }

  get f() {
    return this.formGroup.controls;
  }

  @HostListener('document:keydown.control.s', ['$event'])
  onCtrlS(event: KeyboardEvent) {
    event.preventDefault();
    this.save(event);
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    }
    if (event.altKey && event.shiftKey && (event.key === 'X' || event.key === 'x')) {
      event.preventDefault();
      this.onBackClick();
    }
  }

  ngOnInit() {
    if (!this.item) {
      this.item = new LocationModel();
      this.item.status = "ACTIVE";
      this.item.code = "Auto generated";
    }
    // this.item.status = "ACTIVE";
    /*this.locationService.fetchOdata("", "").then((response: any) => {
      this.LocationDataListComponent.setDataSource(response.value);
      this.LocationList = response.value;

      if(response.value.length > 0) {
        this.formGroup.get("ParentLocationId").setValidators([Validators.required]);
        this.formGroup.get("ParentLocationId").updateValueAndValidity();
        this.formGroup.updateValueAndValidity();
        this.isParentRequired = true;
      }
      ////this.route.params.subscribe((params) => {
    });*/

    var id = this.item.id;
    if (id) {
      this.locationService.getLocation(id).then((responseLocation) => {
        this.item = responseLocation;
        this.formGroup.patchValue({
          Name: this.item.name,
          LocationTypeId: this.item.locationTypeId,
          ParentLocationId: this.item.parentId,
        }, {emitEvent: false});
        /*if(this.item.parentId === null || this.item.parentId === "00000000-0000-0000-0000-000000000000") {
          this.formGroup.get("ParentLocationId").clearValidators();
          this.formGroup.get("ParentLocationId").updateValueAndValidity();
          this.formGroup.updateValueAndValidity();
          this.isParentRequired = false;
          //this.LocationDataListComponent.clear();
        }*/
        this.LocationDataListComponent.clear();
        if (this.item.locationTypeId != "ENTERPRISEGROUP") {
          this.sharedService
            .getParentLocation(this.item.locationTypeId)
            .then((response) => {
              this.LocationDataListComponent.setDataSource(response.body);
            });
        }

        if (this.item.locationTypeId == "STORE") {
          this.storeDisabled = false;
        } else {
          this.storeDisabled = true;
        }
      });
    } else {
      this.item = new LocationModel();
      this.item.status = "ACTIVE";
    }

    this.locationService.fetch_Enum("LocationType").then((response) => {
      this.LocationTypeListComponent.setDataSource(response);
    });
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onLocationSelection(id) {
    if (id == "STORE") {
      this.storeDisabled = false;
    } else {
      this.item.mainStore = false;
      this.storeDisabled = true;
    }
    this.item.locationTypeId = id;
    this.formGroup.get("ParentLocationId").clearValidators();

    this.LocationDataListComponent.clear();
    this.sharedService.getParentLocation(id).then((response) => {
      this.LocationDataListComponent.setDataSource(response.body);
    });

    if (id == "ENTERPRISEGROUP") {
      this.formGroup.get("ParentLocationId").setValidators(null);
      this.formGroup.get("ParentLocationId").updateValueAndValidity();
      this.isParentRequired = false;
    } else {
      this.formGroup
        .get("ParentLocationId")
        .setValidators([Validators.required]);
      this.formGroup.get("ParentLocationId").updateValueAndValidity();
      this.isParentRequired = true;
    }
    this.formGroup.updateValueAndValidity();

    /*this.LocationDataListComponent.setDataSource(this.LocationList);
    if(this.LocationList.length > 0) {
      this.isParentRequired = true;
      this.formGroup.get("ParentLocationId").setValidators([Validators.required]);
      this.formGroup.get("ParentLocationId").updateValueAndValidity();
      this.formGroup.updateValueAndValidity();
      this.item.locationTypeId = id;

      if(this.item.locationTypeId === "ENTERPRISEGROUP") {
        this.formGroup.get("ParentLocationId").clearValidators();
        this.formGroup.get("ParentLocationId").updateValueAndValidity();
        this.formGroup.updateValueAndValidity();
        this.isParentRequired = false;
        this.LocationDataListComponent.clear();
      }
    }*/
  }
  onLocationParentSelection(id) {
    this.item.parentId = id;
    this.sharedService
      .fetchOdataLocation("id in (" + id + ")", "", false, "locationHierarchy")
      .then((x) => {
        var datas = x.value;
        if (datas) {
          const idData = datas.find((x) => x.locationHierarchy.locationChildId);
          this.locationService
            .getLocation(idData.locationHierarchy.locationChildId)
            .then((res) => {
              var loc = res;
              if (loc) {
                this.facilityName = loc.name;
              }
            });
        }
      });
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    this.formGroup.controls["Code"].setValue(this.item.code);
    this.formGroup.markAllAsTouched();

    this.submitted = true;
    if (this.formGroup.invalid) {
      (buttonElement as HTMLElement).removeAttribute("disabled");
      return;
    }

    if (
      this.item.locationTypeId != "ENTERPRISEGROUP" &&
      (this.item.parentId == "" ||
        this.item.parentId == "00000000-0000-0000-0000-000000000000")
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Location.ParentValidation")
      );
      return false;
    }

    if (
      (this.item.parentId == "" || this.item.parentId === undefined) &&
      this.isParentRequired == false
    ) {
      this.item.parentId = "00000000-0000-0000-0000-000000000000";
    }
    if (this.item.locationTypeId === "ENTERPRISEGROUP") {
      this.item.parentId = "00000000-0000-0000-0000-000000000000";
    }

    if (this.item.id) {
      this.locationService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );

          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.item.parentId = "";
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.locationService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.item.parentId = "";
          this.formValidationService.showFailerToast(
            this.translationService.translate("Common.NameExist")
          );
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    ////this.router.navigate(["generalmaster/locations"]);
    this.closeModal.emit();
  }
  onIsMainStoreChange(item) {
    this.item.mainStore = !item.mainStore;
  }
  onIsinventoryStorageUnitAttchedChange(item) {
    this.item.inventoryStorageUnitAttched = !item.inventoryStorageUnitAttched;
  }
}

import { Component, OnInit, ViewChild, HostListener } from "@angular/core";
import { DepartmentModel } from "../../models/department-model";
import { DepartmentService } from "../../services/department-service";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  FormValidationService,
  MatSelectComponent,
} from "pck-general-components";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, Validators, FormControl } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import { FacilityService } from '../../services/facility-service';
import { LocationService } from '../../services/location-service';
import { Observable, Subject, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, tap, switchMap, catchError, merge, map } from 'rxjs/operators';
import { NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { SharedService } from '../../services/shared.service';


@Component({
  selector: "cmn-departments-detail",
  templateUrl: "./departments-detail.component.html",
  styleUrls: ["./departments-detail.component.scss"],
})
export class DepartmentsDetailComponent implements OnInit {

  @ViewChild("FacilityList", { static: true })
  private FacilityListComponent: MatSelectComponent;


  @ViewChild('designationDDL', { static: false })
  public designationDDLComponent: MatSelectComponent;

  @ViewChild("TypeList", { static: true })
  private TypeListComponent: MatSelectComponent;

  @ViewChild('instance', { static: true })
  instance: NgbTypeahead;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  isEnableName: boolean = false;
  itemDepartment: DepartmentModel;
  FacilityData: any = [];
  selectedDepartmentName: string = "";
  locationDataList: CommonDropdownModel[] = [];
  disabledFacility: boolean = true;
  designationList: CommonDropdownModel[] = [];
  prefixData: CommonDropdownModel[] = [];
  fGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    DepartmentName: new FormControl("", Validators.required),
    FacilityId: new FormControl("", Validators.required),
    Type: new FormControl("", Validators.required),
    Head: new FormControl(null),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "DEPARTMENT";
  constructor(private departmentService: DepartmentService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private facilityService: FacilityService,
    private locationService: LocationService,
    private sharedService: SharedService) { }

  get DepartmentFormGroup() {
    return this.fGroup.controls;
  }

  @HostListener('document:keydown.control.s', ['$event'])
  onCtrlS(event: KeyboardEvent) {
    event.preventDefault();
    this.save();
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key === 'X') {
      event.preventDefault();
      this.onBackClick();
    }
  }

  ngOnInit() {
    this.sharedService.getprefix("", "").then((response: any) => {
      this.prefixData = response.value;
    });


    this.sharedService.getHeadList().then((response: any) => {
      response.forEach(element => {
        element.displayName = this.prefixData.find((y) => y.id === element["extraParam"]) ? this.prefixData.find((y) => y.id === element["extraParam"]).displayName + " " + element.displayName : element.displayName;
      });
      this.designationList = response;
    });
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.isEnableName = true;
        this.departmentService.getDepartment(id).then((response) => {
          this.itemDepartment = response;
          this.itemDepartment.head = response.head;
          this.selectedDepartmentName = this.itemDepartment.departmentName;
          this.fGroup.patchValue({
            FacilityId: this.itemDepartment.facilityId,
            Type: this.itemDepartment.type,
            Head: this.itemDepartment.head,
          });
          this.BindFacilityData();
        });
      }
      else {
        this.itemDepartment = new DepartmentModel();
        this.itemDepartment.status = "ACTIVE";
        this.isEnableName = false;
      }
    });

    this.bindDropdownlist();
  }

  private bindDropdownlist() {
    // this.locationService.fetchOdata("", "").then((response: any) => {
    //   this.FacilityListComponent.setDataSource(response.value);
    // });

    this.facilityService.fetchOdata("", "id,locationid,displayname").then((response: any) => {
      // this.FacilityListComponent.setDataSource(response.value);
      this.FacilityData = response.value;
    });


    this.departmentService.fetch_Enum("DepartmentType").then((response) => {
      this.TypeListComponent.setDataSource(response);
    });

    this.locationService.fetchOdata("locationtypeid eq 'DEPARTMENT'", "").then((response: any) => {
      this.locationDataList = response.value;
    });
  }
  onStatusChange(status) {
    this.itemDepartment.status = status;
  }
  onheadSelection(id) {
    this.itemDepartment.head = id;
  }

  onCodeChange(code) {
    this.itemDepartment.code = code;
  }
  onTypelistSelection(event) {
    this.itemDepartment.type = event;
  }
  onfacilityIdSelection(event) {
    this.itemDepartment.facilityId = event;
  }
  formatter(value: any) {
    if (value.name)
      return value.name;
    return value;
  }
  search = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map(term => term === '' ? []
        : this.locationDataList.filter(v => v.name.toLowerCase().indexOf(term.toLowerCase()) > -1).slice(0, 10)),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      })
    );
  }
  public onDepartmentNameBlur(event) {
    this.itemDepartment.departmentName = event.target.value;
  }
  public onDepartmentNamechange(event) {
    this.itemDepartment.departmentName = event.item.name;
    this.itemDepartment.locationId = event.item.id;
    this.selectedDepartmentName = event.item.name;
    this.locationService.getLocation(this.itemDepartment.locationId).then((responseLocation) => {
      this.itemDepartment.code = responseLocation.code;
    });
    this.BindFacilityData();
  }
  BindFacilityData() {
    this.FacilityListComponent.clear();
    this.locationService.getSuperParentLocation("FACILITY", this.itemDepartment.locationId)
      .then((responseFacility) => {
        const _facilityData = this.FacilityData.filter(
          (x) => x.locationId === responseFacility.id
        );
        if (_facilityData && _facilityData.length > 0) {
          this.FacilityListComponent.setDataSource(this.FacilityData);
          this.itemDepartment.facilityId = _facilityData[0].id;
          this.FacilityListComponent.selected = _facilityData[0].id;
          this.fGroup.patchValue({ FacilityId: _facilityData[0].id });
        }
      });
  }
  onTextValueChange(field) {
    this.itemDepartment[field.text] = field.value;
  }

  save() {

    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.fGroup.controls['Code'].setValue(this.itemDepartment.code);
    this.fGroup.markAllAsTouched();
    this.submitted = true;

    if (!this.itemDepartment.facilityId || this.itemDepartment.facilityId == "00000000-0000-0000-0000-000000000000") {
      this.formValidationService.showFailerToast("Facility Not Fetch Properly ");
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if (this.fGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if (this.selectedDepartmentName !== this.itemDepartment.departmentName) {
      const matchingControl = this.fGroup.controls["DepartmentName"];
      matchingControl.setErrors({ mustMatch: true });
      this.fGroup.updateValueAndValidity();
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if (this.itemDepartment.id) {
      this.departmentService.update(this.itemDepartment).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          const nameError = rejected?.errors?.find(
            (e: any) => e.message === 'Department.departmentfacilityRequired'
          );
          if (nameError) {
            this.formValidationService.showFailerToast(this.translationService.translate("Department.departmentfacilityRequired"));
          }
          else {
            this.formValidationService.BindServerErrors(this.fGroup, rejected);
          }
          (button as HTMLElement).removeAttribute('disabled');
        }
      );
    } else {
      this.departmentService.create(this.itemDepartment).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          const nameError = rejected?.errors?.find(
            (e: any) => e.message === 'Department.departmentfacilityRequired'
          );
          if (nameError) {
            this.formValidationService.showFailerToast(this.translationService.translate("Department.departmentfacilityRequired"));
          }
          else {
            this.formValidationService.BindServerErrors(this.fGroup, rejected);
          }
          (button as HTMLElement).removeAttribute('disabled');
        }
      );
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["generalmaster/departments"]);
  }
}

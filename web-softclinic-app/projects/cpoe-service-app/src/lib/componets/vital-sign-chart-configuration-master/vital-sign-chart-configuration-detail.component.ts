import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { VitalSignChartConfigurationModel } from '../../models/vital-sign-chart-configuration-model';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { VitalSignChartConfigurationService } from '../../services/vital-sign-chart-configuration-service';
import { Router, ActivatedRoute } from '@angular/router';
import { FormValidationService, ResourceTranslationService, CommonDropdownModel, MatSelectComponent } from 'pck-general-components';
import { RejectedResponse } from 'pck-api';
import { SharedService } from '../../services/shared.service';
import { ChartParameterDetailComponent } from '../chart-parameter-detail/chart-parameter-detail.component';
import { ChartParameterDetailModel } from '../../models/chart-parameter-detail-model';
import { ChartParameterDetailTableComponent } from '../chart-parameter-detail/chart-parameter-detail-table.component';
import { NgbModal, NgbModalOptions, NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { catchError, debounceTime, distinctUntilChanged, map, merge } from 'rxjs/operators';
import { Observable, of, Subject } from 'rxjs';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'cpoe-vital-sign-chart-configuration-detail',
  templateUrl: './vital-sign-chart-configuration-detail.component.html',
  styleUrls: ['./vital-sign-chart-configuration-detail.component.scss']
})
export class VitalSignChartConfigurationDetailComponent implements OnInit {
  @ViewChild('specialityData', { static: true })
  public specialityDataComponent: MatSelectComponent;
  @ViewChild('FromAgeUoMDDL', { static: true })
  public FromAgeUoMDDLComponent: MatSelectComponent;
  @ViewChild('ToAgeUoMDDL', { static: true })
  public ToAgeUoMDDLComponent: MatSelectComponent;

  item: VitalSignChartConfigurationModel;
  submitted = false;
  FromAgeUoMReq: boolean = false;
  ToAgeUoMReq: boolean = false;
  //fromAgeData: CommonDropdownModel[] = [];
  //toAgeData: CommonDropdownModel[] = [];
  // specialityData: CommonDropdownModel[] = [];
  formGroup = new FormGroup({
    Code: new FormControl(null),
    Name: new FormControl("", [Validators.required, Validators.pattern("^[a-zA-Z0-9 ]+$")]),
    Specialty: new FormControl(null),
    Location: new FormControl(null),
    FromAge: new FormControl(null),
    FromAgeUoM: new FormControl(null),
    ToAge: new FormControl(null),
    ToAgeUoM: new FormControl(null),
    Status: new FormControl(null)
  });

  module: string = "VITAL_SIGN_CHART_CONFIGURATION";
  @ViewChild('chartParameterDetailTableComponent', { static: false }) chartParameterDetailTableComponent: ChartParameterDetailTableComponent;
  @ViewChild("chartparametercontent", { static: true }) chartparametercontent: ElementRef;
  @ViewChild("itemChart", { static: false }) itemChartParameterDetailData: ChartParameterDetailComponent;
  @ViewChild("itemChart", { static: false }) itemChart: ChartParameterDetailComponent;
  @ViewChild('instance', { static: true })
  instance: NgbTypeahead;
  //for serching apply in Location
  searchFailed = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  locationDataList: CommonDropdownModel[] = [];
  starReuired: boolean = false;
  checkLocation: any;
  isApiInProgress: boolean = false;


  // @ViewChild('chartParameterDetailTableComponent', { static: false }) chartParameterDetailTableComponent: ChartParameterDetailTableComponent;
  // @ViewChild("chartparametercontent", { static: true }) chartparametercontent: ElementRef;

  constructor(private vitalSignChartConfigurationService: VitalSignChartConfigurationService,
    private router: Router,
    private route: ActivatedRoute,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public modalService: NgbModal) { }

  ngbModalOptions: NgbModalOptions = {
    size: "lg"
  };
  step = 0;
  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    this.getLocation();
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.vitalSignChartConfigurationService.getVitalmasterMaster(id).then((response) => {
          if (this.isApiInProgress) {
            return;
          }
          this.isApiInProgress = true;

          this.item = response;

          if (this.item.toAge == null || this.item.toAge.toString() == "0")
            this.item.toAge = undefined;
          if (this.item.fromAge == null || this.item.fromAge.toString() == "0")
            this.item.fromAge = undefined;
          if (this.item.location != "" && this.item.location)
            this.sharedService.getSampleCollectionList("id eq " + this.item.location, "name").then((response: any) => {
              this.item.locationName = response.value[0].name;
              this.patchControlsFromItem();
            });

          if (this.item.fromAge != null && this.item.fromAge != undefined && this.item.fromAge.toString() != "")
            this.ValidationFrom();

          if (this.item.vitalsignchartdetails === null || this.item.vitalsignchartdetails === undefined) {
            this.item.vitalsignchartdetails = new Array<ChartParameterDetailModel>();
          }

          this.patchControlsFromItem();
          this.isApiInProgress = false;

        });
      } else {
        this.item = new VitalSignChartConfigurationModel();
        this.item.status = "ACTIVE";

        this.item.vitalsignchartdetails = new Array<ChartParameterDetailModel>();
        this.patchControlsFromItem();
      }
    });

    this.sharedService.getUOMList("uomTypeId eq 'AGEDURATION'", "").then((response: any) => {
      response.value.forEach(element => {
        element.displayName = element.name;
      });
      // this.fromAgeData = response.value;
      // this.toAgeData = response.value;
      this.FromAgeUoMDDLComponent.setDataSource(response.value);
      this.ToAgeUoMDDLComponent.setDataSource(response.value);
      this.patchControlsFromItem();
    });
    this.sharedService.fetchOdataEmployeeSpeciality("", "").then((response: any) => {
      // this.specialityData = response.value;
      this.specialityDataComponent.setDataSource(response.value);
      this.patchControlsFromItem();
    });
  }

  /**
   * `gc-mat-select` binds to reactive forms via `[fControl]`. On edit,
   * values coming from `item` must be patched into the FormControls,
   * otherwise the UI can appear blank even though `[selected]` is set.
   *
   * Safe: patches only when the control has no value (won't override user edits).
   */
  private patchControlsFromItem(): void {
    if (!this.formGroup || !this.item) return;

    const patchIfEmpty = (controlName: string, value: any) => {
      const ctrl = this.formGroup?.controls?.[controlName] as FormControl | undefined;
      if (!ctrl) return;
      const current = ctrl.value;
      if (current === null || current === undefined || current === "") {
        ctrl.setValue(value ?? null, { emitEvent: false });
      }
    };

    patchIfEmpty("Code", this.item.code);
    patchIfEmpty("Name", this.item.name);
    patchIfEmpty("Specialty", this.item.specialty);
    patchIfEmpty("Location", this.item.locationName ?? this.item.location);
    patchIfEmpty("FromAge", this.item.fromAge);
    patchIfEmpty("FromAgeUoM", this.item.fromAgeUom);
    patchIfEmpty("ToAge", this.item.toAge);
    patchIfEmpty("ToAgeUoM", this.item.toAgeUom);
    patchIfEmpty("Status", this.item.status);
  }
  onSpecialitySelection(id) {
    this.item.specialty = id;
  }
  onFromAgeSelection(id) {
    this.item.fromAgeUom = id;
  }
  onToAgeSelection(id) {
    this.item.toAgeUom = id;
  }
  onStatusChange(status) {
    this.item.status = status;
  }
  onCodeChange(code) {
    this.item.code = code;
  }
  onNewRowVitalSignChartAddClick() {
    this.chartParameterDetailTableComponent.tableComponent.refresh();
  }


  onChartParameterDetailEdit(event: any) {
    this.openvitalChart(this.chartparametercontent, event);
  }

  public openvitalChart(chartparametercontent, editrow) {
    if (editrow == undefined) {
      this.item.vitalsignchartdetails.forEach(element => {
        // element.positions = JSON.parse(element.positions);
        element.iseditmode = false;
      });
    }
    const modal = this.modalService.open(chartparametercontent, this.ngbModalOptions);
    modal.result.then(() => { }, () => {

      // this.itemChartParameterDetailData.itemVital = new ChartParameterDetailModel();
    });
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
    try {
      this.submitted = true;
      this.ValidationFrom();
      this.validateLocation(this.item.location);
      if (this.formGroup.invalid) {
        (buttonElement as HTMLElement).removeAttribute('disabled');
        (buttonElement as HTMLElement).removeAttribute('disabled');
        return;
      }

      if (this.item.id) {
        this.vitalSignChartConfigurationService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
          (buttonElement as HTMLElement).removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(this.formGroup, rejected);

            if (rejected && rejected.errors) {
              this.itemChartParameterDetailData.showError(rejected.errors);
            }
          });
      } else {
        this.vitalSignChartConfigurationService.create(this.item).then((response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.recordsave"));
          (buttonElement as HTMLElement).removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            (buttonElement as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);

            if (rejected && rejected.errors) {
              this.itemChartParameterDetailData.showError(rejected.errors);
            }
          });
      }
    } catch (error) {
      (buttonElement as HTMLElement).removeAttribute('disabled');
    }
  }



  ValidationFrom() {
    if (this.item.fromAge != null && this.item.fromAge != undefined && this.item.fromAge.toString() != "") {
      this.starReuired = true;
      if (this.item.toAge == null || this.item.toAge == undefined || this.item.toAge.toString() == "")
        this.formGroup.controls["ToAge"].setErrors({ 'required': true })
      else
        this.formGroup.controls["ToAge"].setErrors(null);

      if (this.item.fromAgeUom == null || this.item.fromAgeUom == "" || this.item.fromAgeUom == undefined)
        this.formGroup.controls["FromAgeUoM"].setErrors({ 'required': true });
      else
        this.formGroup.controls["FromAgeUoM"].setErrors(null);

      if (this.item.toAgeUom == null || this.item.toAgeUom == "" || this.item.toAgeUom == undefined)
        this.formGroup.controls["ToAgeUoM"].setErrors({ 'required': true });
      else
        this.formGroup.controls["ToAgeUoM"].setErrors(null);

      if (parseFloat(this.item.toAge) < parseFloat(this.item.fromAge))
        this.formGroup.controls["FromAge"].setErrors({ 'CustomError': true });
      else
        this.formGroup.controls["FromAge"].setErrors(null);
    }
    this.formGroup.updateValueAndValidity();
  }

  onReset() {
    this.submitted = false;
    this.formGroup.reset();
  }

  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["cpoe/vitalsignchartconfiguration"]);
  }
  getLocation() {
    //for get location data form location table
    this.sharedService.getSampleCollectionList("locationtypeid eq 'DEPARTMENT' or locationtypeid eq 'WARD' or locationtypeid eq 'CLINIC' or locationtypeid eq 'ROOM' or locationtypeid eq 'LABORETORY' ", "").then((response: any) => {
      this.locationDataList = response.value;
    });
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
  formatter(value: any) {
    if (value.name)
      return value.name;
    return value;
  }
  onLocationchange(event) {
    this.item.location = this.locationDataList.find((x) => x.name.trim().toLowerCase() == event.item.name.trim().toLowerCase()).id;
    this.item.locationName = this.locationDataList.find((x) => x.name.trim().toLowerCase() == event.item.name.trim().toLowerCase()).name;
  }
  onLocationBlur(event) {
    const value = event?.target?.value;
    if (!value) return;
    const match = this.locationDataList.find(
      (x) => x.name?.trim().toLowerCase() === value.trim().toLowerCase(),
    );
    if (!match) return;
    this.item.location = match.id;
    this.item.locationName = match.name;

  }
  validateLocation(id) {
    if (!id && id != null && id != undefined && id != "")
      this.formGroup.controls["Location"].setErrors({ 'incorrect': true })
    else

      if (this.item.locationName) {
        if (typeof (this.item.locationName) === "object")
          this.checkLocation = this.locationDataList.find((x) => x.id == this.item.location);
        else
          this.checkLocation = this.locationDataList.find((x) => x.name.trim().toLowerCase() == this.item.locationName.toString().trim().toLowerCase());
        if (!this.checkLocation || this.checkLocation == null || this.checkLocation == undefined)
          this.formGroup.controls["Location"].setErrors({ 'incorrect': true })
        else
          this.formGroup.controls["Location"].setErrors(null);
      }
      else
        this.formGroup.controls["Location"].setErrors(null);
    this.formGroup.updateValueAndValidity();
  }

  validationStar(value, fName) {
    if (fName === "FromAge" && (value != null || value != undefined))
      this.FromAgeUoMReq = true;
    else
      this.FromAgeUoMReq = false;
    if (fName === "ToAge" && (value != null || value != undefined))
      this.ToAgeUoMReq = true;
    else
      this.ToAgeUoMReq = false;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
    if (field.text == "fromAge") {
      this.onValueFormAge(field);
    }
    if (this.formGroup.controls["FromAge"].errors.CustomError)
      this.validaionAge();
  }

  onValueFormAge(field) {
    if (field.text == "fromAge" && field.value != "" && field.value != undefined && field.value != null) {
      this.starReuired = true;
    } else {
      this.starReuired = false;
      this.item.toAgeUom = null;
      this.item.fromAgeUom = null;
      this.item.toAge = "";
    }
  }

  validaionAge() {
    this.formGroup.controls["FromAge"].setErrors(null);
    this.formGroup.controls["ToAge"].setErrors(null);
    this.formGroup.updateValueAndValidity();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      const fakeEvent = { target: document.createElement('button'), srcElement: document.createElement('button') };
      this.save(fakeEvent);
    } else if (event.code === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onBackClick();
    }
  }

}

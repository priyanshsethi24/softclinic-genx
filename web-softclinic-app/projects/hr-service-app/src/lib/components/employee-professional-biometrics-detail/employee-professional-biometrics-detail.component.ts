import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { EmployeeBiometrics, ImageItem, FingerPrintList } from '../../models/employee-biometrics';
import { EmployeeProfessionalDetail } from '../../models/employee-professional-detail';
import { CommonDropdownModel, ResourceTranslationService, MaskDateInputComponent, MatSelectComponent, FormValidationService, Filter } from 'pck-general-components';
import { EmployeeService } from '../../services/employee-service';
import { CodeBlueStatus, EmployeeModel } from '../../models/employee-model';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { EmployeeTypeService } from '../../services/employee-type-service';
import { EmployeeDesignationService } from '../../services/employee-designation-service';
import { SharedService } from '../../services/shared.service';
import { FormGroup, Validators } from '@angular/forms';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { NgbModal, ModalDismissReasons, NgbModalRef, NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { Observable, of, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, tap, switchMap, catchError, merge, filter, map } from 'rxjs/operators';
import { CommonDropdownWithModuleIdModel } from 'accounting-billing-service-app';
import { PayScaleMasterService } from '../../services/pay-scale-master-service';
////import { CommonDropdownWithCodeModel, displayGridData, OrdermasterModel } from '../../models/ordermaster-model';

@Component({
  selector: 'hr-employee-professional-biometrics-detail',
  templateUrl: './employee-professional-biometrics-detail.component.html',
  styleUrls: ['./employee-professional-biometrics-detail.component.scss']
})
export class EmployeeProfessionalBiometricsDetailComponent implements OnInit {
  @ViewChild('designationDDL', { static: false })
  public designationDDLComponent: MatSelectComponent;
  @ViewChild('specialityDDL', { static: false })
  public specialityDDLComponent: MatSelectComponent;
  @ViewChild('typeDDL', { static: false })
  public typeDDLComponent: MatSelectComponent;
  // itemBio: EmployeeBiometrics[] = [];
  @ViewChild('DOJoiningdate', { static: false }) DOJoiningdate: MaskDateInputComponent;
  @ViewChild('dateOfResignationdate', { static: false }) dateOfResignationdate: MaskDateInputComponent;
  //@ViewChild('employeeCategoryDDL', { static: true })
  @Input() item: EmployeeProfessionalDetail;
  @Input() empPic: ImageItem;
  @Input() empSign: ImageItem;
  @Input() formGroup: FormGroup;
  @Input() empFinger: FingerPrintList;
  @Input() submitted: boolean;
  levelData: CommonDropdownModel[] = [];

  employeeCategoryData: CommonDropdownModel[] = [];
  //typeData: CommonDropdownModel[] = [];
  employmentStatusData: CommonDropdownModel[] = [];
  designationData: CommonDropdownModel[] = [];
  specialityData: CommonDropdownModel[] = [];
  specialityCategoryData: CommonDropdownModel[] = [];
  knownlanguageData: CommonDropdownModel[] = [];
  EmployeeCategoryData: CommonDropdownModel[] = [];
  reportingAuthorityData: CommonDropdownModel[] = [];
  reportingAuthorityEmployeeData: EmployeeModel[] = [];
  prefixData: CommonDropdownModel[] = [];
  codeBlueStatusData = CodeBlueStatus;
  codeBlueStatusenumdata = [];
  imageList: Array<ImageItem>;
  imageItem: ImageItem = new ImageItem();
  imgtype: string;
  validSign: boolean = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searchFailed = false;
  filterData: CommonDropdownModel[] = [];
  public selectedFilesTotal = 0;
  colorTypeData = [];
  countrylist: any;
  showAll = true;
  IsDisabled: boolean = true;
  ShowFilter = true;
  dropdownSettings: IDropdownSettings = {};
  servicesList: any;
  searching = false;
  isdisableDoctorChargeDetail: boolean = true;
  PayScaleData: CommonDropdownModel[];
  Filter: Filter = new Filter();

  salaryBasedOnOptions = [
    { id: "Total Working Hours", displayName: "Total Working Hours" },
    { id: "Total Working Days", displayName: "Total Working Days" },
    { id: "Total Monthly Days", displayName: "Total Monthly Days" },
  ];

  weeklyOffOptions = [
    { id: "Sunday", displayName: "Sunday" },
    { id: "Monday", displayName: "Monday" },
    { id: "Tuesday", displayName: "Tuesday" },
    { id: "Wednesday", displayName: "Wednesday" },
    { id: "Thursday", displayName: "Thursday" },
    { id: "Friday", displayName: "Friday" },
    { id: "Saturday", displayName: "Saturday" },
  ];

  constructor(private employeeService: EmployeeService,
    public translationService: ResourceTranslationService,
    private employeeTypeService: EmployeeTypeService,
    private employeeDesignationService: EmployeeDesignationService,
    private sharedService: SharedService,
    public formValidationService: FormValidationService,
    private sanitizer: DomSanitizer,
    private payScaleMasterService: PayScaleMasterService) {
    //this.codeBlueStatusenumdata = Object.keys(this.codeBlueStatusData).filter(f => !isNaN(Number(f)));
  }

  ngOnInit() {
    this.employeeService.fetch_Enum("ColorType").then((response: any) => {
      this.colorTypeData = response;
    });

    this.bindEmployeeCategory();
    this.employeeService.fetch_Enum("EmployeeLevel").then((response) => {
      this.levelData = response;
    });

    this.employeeService.fetch_Enum("EmployeeCategorys").then((response) => {
      this.employeeCategoryData = response;
    });
    if(this.item && this.item.employeeCategoryId) {
      this.onemployeeCategorySelection(this.item.employeeCategoryId);
    }

    this.employeeService.fetchOdata("", "displayname,id,name,prefix").then((response: any) => {
      this.reportingAuthorityEmployeeData = response.value;
      this.BindMasterData()
        .then(() => {
          this.reportingAuthorityEmployeeData.forEach((element: EmployeeModel) => {
            let obj: CommonDropdownModel = new CommonDropdownModel();
            obj.id = element.id;

            const prefix = this.prefixData.find(
              (x) => x.id === element.prefix
            );
            let prefixName = "";
            if(prefix) {
              prefixName = prefix.displayName;
            }
            obj.displayName = (prefixName != "" ? prefixName + " " : "") + element.displayName.toString();
            this.reportingAuthorityData.push(obj);
          });
        });
    });

    this.employeeService.fetch_Enum("EmployeeStatus").then((response) => {
      this.employmentStatusData = response;
    });
    this.employeeDesignationService.fetchOdata("", "").then((response: any) => {
      // this.designationData = response.value;
      this.designationDDLComponent.setDataSource(response.value);
    });
    this.sharedService.fetctOdataspecialityData("", "").then((response: any) => {
      // this.specialityData = response.value;
      this.specialityDDLComponent.setDataSource(response.value);
    });
    this.employeeService.fetch_Enum("EmployeeSpecialityCategory").then((response) => {
      this.specialityCategoryData = response;
    });

    this.sharedService.fetctOdataKnownLanguageList("", "").then((response: any) => {
      this.knownlanguageData = response.value;

    });

    if(this.item.id) {
      this.IsDisabled = false;
      this.formGroup.controls['dateOfResignation'].enable()
    }
    this.formGroup.updateValueAndValidity();

    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "id",
      textField: "displayName",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 15,
      allowSearchFilter: this.ShowFilter,
    };


    if(this.empFinger.Files == undefined || this.empFinger.Files == null) {
      this.empFinger.Files = new Array<ImageItem>();
    }

    if (this.item.codeBlueStatusApplicable)
      this.formGroup.controls["CodeBlueStatusId"].setErrors({ 'required': true });
    else
      this.formGroup.controls["CodeBlueStatusId"].setErrors(null);
    this.formGroup.controls['ColorType'].disable();

    if(this.empSign.ImagePath != undefined && this.empSign.ImagePath != "") {
      this.validSign = true;
      //this.empSign.ImagePath = this.sanitizer.bypassSecurityTrustUrl(this.empSign.ImagePath);
    } else {
      this.validSign = false;
      this.empSign.ImagePath = "";
    }

    if(this.item.doctorChargeService) {
      this.sharedService.fetchOdataServices("id eq " + this.item.doctorChargeService, "name").then((response) => {
        this.item.doctorChargeServiceName = response.value[0]?.name
      });
    }
    this.isdisableDoctorChargeDetail = this.item.employeeCategoryId == "DOCTOR" ? false : true;
    this.conditionalValidationForDoctorCharge();

    this.getPayScaleData();
  }

  get f() {
    return this.formGroup.controls;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }


  filtersearch = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map(term => term === '' ? []
        : this.reportingAuthorityData.filter(v => v.displayName.toLowerCase().indexOf(term.toLowerCase()) > -1).slice(0, 10)),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      })
    );
  }

  formatter(value: any) {
    if (value.displayName)
      return value.displayName;
    return value;
  }

  private bindEmployeeCategory() {
    this.sharedService
      .fetctOdataEmployeeCategoryList("", "")
      .then((response: any) => {
        this.EmployeeCategoryData = response.value;
      });
  }

  onknownlanguageSelection(id) {
    this.item.knownLanguages = id;
  }

  onspecialityCategorySelection(id) {
    this.item.specialityCategoryId = id;
  }

  onsalaryBasedOnChange(id) {
    this.item.salaryBasedOn = id;
  }

  onweeklyOffChange(id) {
    this.item.weeklyOff = id;
  }

  onPayScaleChange(id) {
    this.item.payScaleId = id;
  }

  onspecialitySelection(id) {
    this.item.specialityId = id;
  }
  ondesignationSelection(id) {
    this.item.designation = id;
  }
  onemploymentStatusSelection(id) {
    this.item.employmentStatus = id;
  }
  ontypeDataSelection(id) {
    this.item.typeId = id;
  }
  onemployeeCategorySelection(id) {
    this.item.employeeCategoryId = id;
    this.isdisableDoctorChargeDetail = this.item.employeeCategoryId == "DOCTOR" ? false : true;
    this.employeeTypeService.fetchOdata("EmployeeCategoryId eq '" + this.item.employeeCategoryId + "'", "").then((response: any) => {
      // this.typeData = response.value;
      this.typeDDLComponent.setDataSource(response.value);
    });
  }
  onlevelDataSelection(id) {
    this.item.levelId = id;
  }

  onAppointableChange(item) {
    this.item.appointable = !item.appointable;
  }

  onrewardSchemeApplicableChange(item) {
    this.item.rewardSchemeApplicable = !item.rewardSchemeApplicable;
  }

  onCodeBlueStatusApplicableChange(item) {
    this.item.codeBlueStatusApplicable = !item.codeBlueStatusApplicable;
    if(this.item.codeBlueStatusApplicable) {
      // this.formGroup.controls["CodeBlueStatusId"].setErrors({ 'required': true });
      this.formGroup.controls['CodeBlueStatusId'].enable();
    } else {
      // this.formGroup.controls["CodeBlueStatusId"].setErrors(null);
      this.formGroup.controls['CodeBlueStatusId'].disable();
      this.item.colorType = "";



    }
    this.formGroup.updateValueAndValidity();
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if(!current.prefixData ||
        current.prefixData.length == 0
      ) {
        Promise.all<any[]>([
          this.sharedService.fetctOdataPatientPrefix("", "")
        ]).then(function (response: any) {
          current.prefixData = response[0].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  _keyPress(event: any) {
    const pattern = /^[0-9]*$/;
    let inputChar = String.fromCharCode(event.charCode);

    if (!pattern.test(inputChar)) {
      // invalid character, prevent input
      event.preventDefault();
    }
  }
  focusOutFunction(event, fcName) {
    if(event.target.value.length > 0) {
      this.IsValidDate(event.target.value, fcName);
    }
  }

  IsValidDate(inputDate, fcName) {
    var date = Date.parse(inputDate);
    if (isNaN(date)) {
      this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
    } else {
      if ((new Date(inputDate).getFullYear().toString().length != 4)) {
        this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
      } else {
        this.formGroup.controls[fcName].setErrors(null);
      }
    }
  }

  onDateChange(datevalue, fieldName) {
    if(fieldName === 'dateOfJoining') {
      this.item.dateOfJoining = datevalue;
    }
    else if(fieldName === 'dateOfResignation') {
      this.item.dateOfResignation = datevalue;
    }

  }
  onColorTypeSelectedChange(id) {
    this.item.colorType = id;
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onAutoVisitChargeSelection(item) {
    this.item.ipdAutoVisitChargeApplicable = !item.ipdAutoVisitChargeApplicable;
    this.conditionalValidationForDoctorCharge();
  }

  conditionalValidationForDoctorCharge() {
    if(this.item.ipdAutoVisitChargeApplicable) {
      // Apply the required validator
      this.formGroup.get("DoctorChargeService")?.setValidators([Validators.required]);
    } else {
      // Clear the validators completely
      this.formGroup.get("DoctorChargeService")?.clearValidators();
    }
    // Update the form control state
    this.formGroup.get("DoctorChargeService")?.updateValueAndValidity();

    // Optionally, mark all controls as touched to trigger error messages
    // this.formGroup.markAllAsTouched();
  }
  searchServices = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap((term) =>
        (term !== "" && term.toString().length < 3)
          ? [] : term === "" ? this.item.doctorChargeService = ""
            : new Promise((resolve, reject) => {
              this.BindServiceMasterData(term).then(() => {
                this.searching = false;
                resolve(this.servicesList);
                if (this.servicesList.length > 0) return this.servicesList;
                else {
                  this.formValidationService.showFailerToast(
                    this.translationService.translate("Common.NodataFound")
                  );
                  return;
                }
              });
            })
      ),
      catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  BindServiceMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.serviceSearchForIPD(term)
      ]).then((response: any) => {
        current.servicesList = [];
        const otherServices = response[0];
        otherServices.forEach((element: CommonDropdownWithModuleIdModel) => {
          element.displayName = "otherServices";
          element.moduleId = element.id;
          current.servicesList.push(element);
        });
        resolve();
      });
    });
  }

  checkChargeble(serviceids): Promise<boolean> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getService(serviceids)
      ]).then(function (response: any) {
        var servicesTenantMasterList = response[0];
        if(servicesTenantMasterList) {
          if(servicesTenantMasterList.serviceInformation && servicesTenantMasterList.serviceInformation.serviceIds) {
            var serviceTypeArray = JSON.parse(servicesTenantMasterList.serviceInformation.serviceIds);
            var isChargable = serviceTypeArray ? serviceTypeArray.filter((x) => x.id.toString().toUpperCase() == "CHARGEABLE") : [];
            if(isChargable.length == 0) {
              resolve(false)

            } else {
              resolve(true);
            }
          } else {
            resolve(false);
          }
        } else {
          resolve(false);
        }
      });
    })
  }

  async onServiceSelectChange(event: any) {
    var found = await this.checkChargeble(event.item.id);
    if(!found) {
      this.formValidationService.showFailerToast(this.translationService.translate("Common.selectChargebleService"));
      event = null;
      return;
    }

    this.item.doctorChargeService = event.item.id;
    this.item.doctorChargeServiceName = event.item.name;
  }

  public async getPayScaleData() {
    this.Filter.perPage = 1500;
    this.payScaleMasterService.getPayScaleMaster(this.Filter, "").then((response: any) => {
      const result = response?.body ?? [];
      this.PayScaleData = result.map(x => ({
        id: x.id,
        name: x.payScaleName,
        displayName: x.payScaleName
      }));
    });
  }
}

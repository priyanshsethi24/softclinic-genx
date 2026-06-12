import { Router, ActivatedRoute } from "@angular/router";
import { FacilityAddressModel } from "../../models/facility-address-model";
import { FacilityContactPersonDetailModel } from "../../models/facility-contact-person-detail-model";
import { FormGroup, Validators, FormControl } from "@angular/forms";
import {
  FormValidationService,
  CommonDropdownModel,
  ResourceTranslationService,
  MatSelectComponent,
} from "pck-general-components";
import { RejectedResponse } from "pck-api";
import { DomSanitizer } from "@angular/platform-browser";
import { RegexModel } from 'pck-general-components';
import { Component, ElementRef, OnInit, ViewChild, Input, EventEmitter, Output, HostListener } from '@angular/core';
import { FacilityAffiliationOrgDetailModel } from '../../models/facility-affiliation-org-detail-model';
import { FacilityModel } from '../../models/facility-model';
import { FacilityService } from '../../services/facility-service';
import { Observable, Subject, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, tap, switchMap, catchError, merge, map } from 'rxjs/operators';
import { NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { EmployeeSpecialityService } from '../../services/employee-speciality-service';
import { LocationService } from '../../services/location-service';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { CurrencyMasterService } from '../../services/currency-master-service';

@Component({
  selector: "cmn-facilitys-detail",
  templateUrl: "./facilitys-detail.component.html",
  styleUrls: ["./facilitys-detail.component.scss"],
})
export class FacilitysDetailComponent implements OnInit {
  @ViewChild("FacilityTypeList", { static: true })
  private FacilityTypeListComponent: MatSelectComponent;
  @ViewChild("BaseCurrencyList", { static: true })
  private BaseCurrencyListComponent: MatSelectComponent;
  @ViewChild("specilitesTypeIdList", { static: true })
  private specilitesTypeIdListComponent: MatSelectComponent;
  @ViewChild("imagefile", { static: true }) imagefile: ElementRef;
  @ViewChild("Headerimagefile", { static: true }) Headerimagefile: ElementRef;
  disabledFacility: boolean = true;
  sunday: string = "";
  monday: string = "";
  tuesday: string = "";
  wednesday: string = "";
  thursday: string = "";
  friday: string = "";
  saturday: string = "";
  weeklyOffDay = [
    this.sunday = this.translationService.translate("Common.Sunday"),
    this.monday = this.translationService.translate("Common.Monday"),
    this.tuesday = this.translationService.translate("Common.Tuesday"),
    this.wednesday = this.translationService.translate("Common.Wednesday"),
    this.thursday = this.translationService.translate("Common.Thursday"),
    this.friday = this.translationService.translate("Common.Friday"),
    this.saturday = this.translationService.translate("Common.Saturday"),
  ];
  @ViewChild('instance', { static: true })
  instance: NgbTypeahead;

  @Input() item: FacilityModel;
  FacilityTypeData: CommonDropdownModel[] = [];
  SpecialityTypeData: CommonDropdownModel[] = [];
  BaseCurrencyTypeData: CommonDropdownModel[] = [];
  CityData: CommonDropdownModel[] = [];
  StateData: CommonDropdownModel[] = [];
  CountryData: CommonDropdownModel[] = [];
  InchargeDesTypeData: CommonDropdownModel[] = [];
  SpecialtyData: CommonDropdownModel[] = [];
  ParentLocationData: CommonDropdownModel[] = [];
  formGroup: FormGroup;
  myForm: FormGroup;
  facilityAddressformGroup: FormGroup;
  facilityAffilitionformGroup: FormGroup;
  facilityContactDetailformGroup: FormGroup;
  submitted = false;
  module: string = "FACILITY";
  WeekDaysListdisabled: boolean = true;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  isEnableName: boolean = false;
  currencydisable: boolean = false;
  step = 0;
  facilitylable: string;
  contactlable: string;
  specialitylable: string;
  weeklyofflable: string;
  affiliationslable: string;
  selectedLocationName: string = "";
  locationDataList: CommonDropdownModel[] = [];
  specilitesTypeData: CommonDropdownModel[] = [];
  dropdownSettings: IDropdownSettings = {};
  showAll = true;
  ShowFilter = true;
  @Output() closeModal = new EventEmitter<any>();
  fileData: File = null;

  constructor(private facilityService: FacilityService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private sanitizer: DomSanitizer,
    private locationService: LocationService,
    private employeeSpecialityService: EmployeeSpecialityService,
    private currencyMasterService: CurrencyMasterService) { }
  get f() {
    return this.formGroup.controls;
  }
  public website: string = "(https?://)?([\\da-z.-]+)\\.([a-z.]{2,6})[/\\w .-]*/?";
  ptrn: RegexModel = new RegexModel();
  FacilityBindformgroup() {
    this.formGroup = new FormGroup({
      Code: new FormControl("", Validators.required),
      Name: new FormControl("", Validators.required),
      Status: new FormControl(null),
      FacilityTypeId: new FormControl("", Validators.required),
      BaseCurrencyId: new FormControl("", Validators.required),
      specilitesTypeId: new FormControl(""),
      FacilityShortName: new FormControl(null, Validators.pattern("^[a-zA-Z ]+$")),
      FacilityTaxNo: new FormControl(null),
      LicenceNumber: new FormControl(null, Validators.pattern("^[a-zA-Z0-9 ]+$")),
      ParentLocationId: new FormControl(null),
      WeekDaysList: new FormControl(null),
      Website: new FormControl(null, Validators.pattern(this.website)),
      Specialty: new FormControl(null),
      facilityAddress: new FormGroup({
        PostBoxNumber: new FormControl(null),
        AddressLine1: new FormControl(""),
        CityName: new FormControl(""),
        StateName: new FormControl(""),
        Country: new FormControl(""),
        Zipcode: new FormControl(""),
        AddressLine2: new FormControl(null),
        EmailId: new FormControl(null, Validators.email),
        PhoneNumber1: new FormControl(null),
        PhoneNumber2: new FormControl(null),
        FaxNumber: new FormControl(null),
      }),
      facilityAffiliationOrgDetail: new FormGroup({
        FacilityAffiliationOrgName: new FormControl("", [Validators.pattern("^[a-zA-Z0-9 ]+$")]),
        PostBoxNumber: new FormControl(null),
        AddressLine2: new FormControl(null),
        AddressLine1: new FormControl(null),
        CityId: new FormControl(null),
        StateId: new FormControl(null),
        CountryId: new FormControl(null),
        Zip: new FormControl("", [Validators.pattern(this.ptrn.pinCode), Validators.minLength(6)]),
        PhoneNumber1: new FormControl(null),
        PhoneNumber2: new FormControl(null),
        EmailId: new FormControl("", [Validators.email]),
        FaxNumber: new FormControl(null, [Validators.pattern(this.ptrn.mobile), Validators.maxLength(25)]),
        Website: new FormControl(null, Validators.pattern(this.website)),
      }),
      facilityContactPersonDetail: new FormGroup({
        EmailId: new FormControl(null, Validators.email),
        PhoneNumber: new FormControl(null),
        FacilityInCharge: new FormControl(null, Validators.pattern("^[a-zA-Z-. ]*$")),
        InChargeDesignationId: new FormControl(null),
      })
    });
  }

  FacilityAddressBindformgroup() {
    this.facilityAddressformGroup = this.formGroup.get("facilityAddress") as FormGroup;
  }

  FacilityAffilitionBindformgroup() {
    this.facilityAffilitionformGroup = this.formGroup.get("facilityAffiliationOrgDetail") as FormGroup;
  }

  FacilityContactDetailBindformgroup() {
    this.facilityContactDetailformGroup = this.formGroup.get("facilityContactPersonDetail") as FormGroup;
  }

  panelOpenState = false;
  isDisabled = true;
  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }
  selected_Weekdays: string = "";

  onSelection(e, v) {
    this.selected_Weekdays = v.selected.map((item) => item.value);
  }

  _weekDaysList: string[] = [];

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
    this.facilitylable = this.translationService.translate("Facilitylist.Facilitylable");
    this.contactlable = this.translationService.translate("Facilitylist.Contactlable");
    this.specialitylable = this.translationService.translate("Facilitylist.Specialitylable");
    this.weeklyofflable = this.translationService.translate("Facilitylist.Weeklyofflable");
    this.affiliationslable = this.translationService.translate("Facilitylist.Affiliationslable");

    this.FacilityBindformgroup();
    this.FacilityAddressBindformgroup();
    this.FacilityAffilitionBindformgroup();
    this.FacilityContactDetailBindformgroup();
    // this.facilityService.fetch_Enum("LocationType").then((response) => {
    //   this.FacilityTypeData = response;
    // });

    this.locationService.fetchOdata("", "").then((response: any) => {
      this.FacilityTypeData = response.value;
    });

    this.currencyMasterService.fetchOdata("", "").then((response: any) => {
      this.BaseCurrencyListComponent.setDataSource(response.value);
    });
    this.locationService.fetchOdata("locationtypeid eq 'FACILITY' or locationtypeid eq 'FACILITYPHARMACY'", "").then((response: any) => {
      this.locationDataList = response.value;
    });

    this.employeeSpecialityService.fetchOdata("", "")
      .then((response: any) => {
        this.specilitesTypeData = response.value;
      });

    ////this.route.params.subscribe((params) => {
    var id = this.item.id;
    if (id) {
      this.isEnableName = true;
      this.facilityService.getFacility(id).then((response) => {
        this.item = response;
        this.selectedLocationName = this.item.name;
        var stateid = response.facilityAddress.stateId;
        var cityid = response.facilityAddress.cityId;
        if (this.item.base64LogoString == null || this.item.base64LogoString == 'undefined' || this.item.base64LogoString == "")
          this.item.base64LogoString = "";
        else {
          this.item.base64LogoString = this.sanitizer.bypassSecurityTrustUrl(
            this.item.base64LogoString
          );
        }
        if (response.facilityAffiliationOrgDetail == null) {
          this.item.facilityAffiliationOrgDetail = new FacilityAffiliationOrgDetailModel();
        }
        if (response.facilityAddress == null) {
          this.item.facilityAddress = new FacilityAddressModel();
        }
        if (this.item.weeklyOffDay != undefined ||
          this.item.weeklyOffDay != ""
        ) {
          this.item.weeklyOffDay = JSON.parse(this.item.weeklyOffDay);
        }
        if (this.item.basecurrencyid != null && this.item.basecurrencyid != '00000000-0000-0000-0000-000000000000') {
          this.currencydisable = true;
        }
        else {
          this.item.basecurrencyid = '';
          this.currencydisable = false;

        }
        if (response.specilitesTypeId != null || undefined) {
          this.item.specilitesTypeId = JSON.parse(response.specilitesTypeId);
        }
        if (this.item.base64LetterHead == null || this.item.base64LetterHead == 'undefined' || this.item.base64LetterHead == "") {
          this.item.base64LetterHead = "";
        } else {
          this.item.base64LetterHead = this.sanitizer.bypassSecurityTrustUrl(this.item.base64LetterHead);
        }

        if (this.item.base64FooterHead == null || this.item.base64FooterHead == 'undefined' || this.item.base64FooterHead == "") {
          this.item.base64FooterHead = "";
        } else {
          this.item.base64FooterHead = this.sanitizer.bypassSecurityTrustUrl(this.item.base64FooterHead);
        }

        this.item.facilityAddress.cityId = cityid;
        this.item.facilityAddress.stateId = stateid;
        this.formGroup.patchValue({
          FacilityTypeId: this.item.facilityTypeId,
          BaseCurrencyId: this.item.basecurrencyid,
        }, { emitEvent: false });
      });
    } else {
      this.item = new FacilityModel();
      this.item.status = "ACTIVE";
      this.isEnableName = false;
      this.currencydisable = false;
      //this.item.facilityTypeId = "FACILITY";
      this.item.facilityAffiliationOrgDetail = new FacilityAffiliationOrgDetailModel();
      this.item.facilityAddress = new FacilityAddressModel();
      this.item.facilityContactPersonDetail = new FacilityContactPersonDetailModel();
    }
    ////});

    // this.locationService.fetchOdata("", "").then((response: any) => {
    //   this.ParentLocationListComponent.setDataSource(response.value);
    // });

    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "id",
      textField: "displayName",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      itemsShowLimit: 15
    };
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onbaseCurrencyIdSelection(event) {
    this.item.basecurrencyid = event;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  ParentLocationSelection(event) {
    this.item.parentLocationId = event;
  }
  onfacilityTypeSelection(event) {
    this.item.facilityTypeId = event;
  }
  OnSpecialityTypeDataSelection(event) {
    this.item.specilitesTypeId = event;
  }
  public picked(event) {
    let fileList: FileList = event.target.files;
    if (fileList.length > 0) {
      const file: File = fileList[0];
      this.handleInputChange(file); //turn into base64
    }
  }

  handleInputChange(files) {
    var file = files;
    var pattern = /image\/.*|application\/pdf/;
    var reader = new FileReader();
    if (!file.type.match(pattern)) {
      alert("invalid format");
      return;
    }
    reader.onloadend = this._handleReaderLoaded.bind(this);
    reader.onload = (_event) => {
      this.item.base64LogoString = reader.result;
    };
    this.item.logoName = files.name;
    reader.readAsDataURL(file);
  }

  _handleReaderLoaded(e) {
    let reader = e.target;
    var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    this.item.facilityLogo = base64result;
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

  public onLocationNameBlur(event) {
    this.item.name = event.target.value;
  }
  public onFacilityNamechange(event) {
    this.item.name = event.item.name;
    this.item.locationId = event.item.id;
    this.selectedLocationName = event.item.name;
    this.locationService.getLocation(this.item.locationId).then((responseLocation) => {
      //this.item.parentLocationId = responseLocation.parentId;
      this.item.facilityTypeId = responseLocation.parentId;
      this.item.code = responseLocation.code;

    });
  }


  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  save() {
    this.formGroup.controls['Code'].setValue(this.item.code);
    this.formGroup.markAllAsTouched();
    this.submitted = true;

    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      if (this.facilityAddressformGroup.invalid) {
        this.step = 1;
      } else if (this.facilityAffilitionformGroup.invalid) {
        this.step = 3;
      }
      this.submitted = false;
      return;
    }
    if (this.selectedLocationName !== this.item.name) {
      const matchingControl = this.formGroup.controls["Name"];
      matchingControl.setErrors({ mustMatch: true });
      this.formGroup.updateValueAndValidity();
      this.submitted = false;
      return;
    }

    if (typeof this.item.base64LogoString != "string" &&
      this.item.base64LogoString != undefined
    ) {
      this.item.base64LogoString = this.item.base64LogoString.changingThisBreaksApplicationSecurity;
    }

    if (typeof this.item.base64LetterHead != "string" && this.item.base64LetterHead != undefined) {
      this.item.base64LetterHead = this.item.base64LetterHead.changingThisBreaksApplicationSecurity;
    }

    if (typeof this.item.base64FooterHead != "string" && this.item.base64FooterHead != undefined) {
      this.item.base64FooterHead = this.item.base64FooterHead.changingThisBreaksApplicationSecurity;
    }



    if (this.item.weeklyOffDay) {
      if (this.item.weeklyOffDay.length > 0) {
        this.item.weeklyOffDay = JSON.stringify(this.item.weeklyOffDay);
      }
    }
    if (this.item.facilityContactPersonDetail.inChargeDesignationId === "") {
      this.item.facilityContactPersonDetail.inChargeDesignationId = "00000000-0000-0000-0000-000000000000";
    }
    if (this.item.specilitesTypeId) {
      if (this.item.specilitesTypeId.length > 0) {
        this.item.specilitesTypeId = JSON.stringify(
          this.item.specilitesTypeId);
      }
      else {
        this.item.specilitesTypeId = JSON.stringify("");
      }
    }
    else {
      this.item.specilitesTypeId = JSON.stringify("");
    }

    this.submitted = true;
    if (this.item.id) {
      this.facilityService.update(this.item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.submitted = false;
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
          this.submitted = false;
        }
      );
    } else {
      this.facilityService.create(this.item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.submitted = false;
          this.backToList();
        },
        (rejected: RejectedResponse) => {

          const errors = Array.isArray(rejected?.errors) ? rejected.errors : [];

          const nameError = errors.find(
            (e: any) => e?.message === 'Common.NameExist'
          );

          const codeError = errors.find(
            (e: any) => e?.message === 'Common.CodeExist'
          );

          if (nameError) {
            this.formValidationService.showFailerToast(
              this.translationService.translate("Common.NameExist")
            );
          }
          else if (codeError) {
            this.formValidationService.showFailerToast(
              this.translationService.translate("Common.CodeExist")
            );
          }
          else {
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }

          this.submitted = false;
        }
      );
    }
  }

  deleteimage(photovariable) {
    this.item.facilityLogo = "";
    this.item.base64LogoString = "";
    this.imagefile.nativeElement.value = "";
    photovariable.value = ""
    this.item.logoName = "";
  }

  deleteHeaderimage(headerimg) {
    this.item.base64LetterHead = "";
    this.item.letterHeadImage = "";
    this.item.headerName = "";
    headerimg.value = "";
  }

  deleteFooterimage(footerimg) {
    this.item.base64FooterHead = "";
    this.item.footerImage = "";
    this.item.footerName = "";
    footerimg.value = "";
  }


  onBackClick() {
    this.backToList();
  }

  private backToList() {
    ////this.router.navigate(["generalmaster/facilities"]);
    this.closeModal.emit();
  }

  SelectedspecilitesTypeId(values: any) {
    this.item.specilitesTypeId = values;
  }

  Headerpicked(event) {
    let fileList: FileList = event.target.files;
    if (fileList.length > 0) {
      const file: File = fileList[0];
      this.handleInputChangeHeader(file); //turn into base64
    }
  }
  handleInputChangeHeader(filesHeader) {
    var file = filesHeader;
    var pattern = /image\/.*|application\/pdf/;
    var reader = new FileReader();
    if (!file.type.match(pattern)) {
      alert("invalid format");
      return;
    }
    reader.onloadend = this.handleReaderLoadedHeader.bind(this);
    reader.onload = (_event) => {
      this.item.base64LetterHead = reader.result;
    };
    this.item.headerName = filesHeader.name;
    reader.readAsDataURL(file);
  }

  handleReaderLoadedHeader(e) {
    let reader = e.target;
    var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    this.item.letterHeadImage = base64result;
  }

  Footerpicked(event) {
    let fileList: FileList = event.target.files;
    if (fileList.length > 0) {
      const file: File = fileList[0];
      this.handleInputChangeFooter(file); //turn into base64
    }
  }
  handleInputChangeFooter(filesFooter) {
    var file = filesFooter;
    var pattern = /image\/.*|application\/pdf/;
    var reader = new FileReader();
    if (!file.type.match(pattern)) {
      alert("invalid format");
      return;
    }
    reader.onloadend = this.handleReaderLoadedFooter.bind(this);
    reader.onload = (_event) => {
      this.item.base64FooterHead = reader.result;
    };
    this.item.footerName = filesFooter.name;
    reader.readAsDataURL(file);
  }

  handleReaderLoadedFooter(e) {
    let reader = e.target;
    var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    this.item.footerImage = base64result;
  }
}

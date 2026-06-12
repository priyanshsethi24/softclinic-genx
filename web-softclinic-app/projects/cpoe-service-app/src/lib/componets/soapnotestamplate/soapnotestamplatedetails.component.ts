import { Component, HostListener, OnInit, ViewChild } from "@angular/core";
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { IDropdownSettings } from "ng-multiselect-dropdown";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { SoapnotestamplateModel } from "../../models/soapnotestamplate-model";
import { TamplateSectionBlockDetailsModel } from "../../models/tamplate-section-block-details-model";
import { SharedService } from "../../services/shared.service";
import { PatientregistrationService } from 'patient-service-app';
import { SoapnotestamplateService } from "../../services/soapnotestamplate-service";
import { TamplatesectionblockdetailComponent } from "../tamplatesection-blockdetail/tamplatesectionblockdetail.component";

@Component({
  selector: "cpoe-soapnotestamplatedetails",
  templateUrl: "./soapnotestamplatedetails.component.html",
  styleUrls: ["./soapnotestamplatedetails.component.scss"],
})
export class SoapnotestamplatedetailsComponent implements OnInit {
  @ViewChild("departmentlist", { static: true })
  public departmentlistComponent: MatSelectComponent;

  @ViewChild("nursingDDL", { static: true })
  public nursingDDLComponent: MatSelectComponent;

  @ViewChild("cliniclist", { static: true })
  public cliniclistComponent: MatSelectComponent;
  @ViewChild(TamplatesectionblockdetailComponent, { static: false })
  Tamplatesectionblockdetail: TamplatesectionblockdetailComponent;

  item: SoapnotestamplateModel;

  // departmentlist: CommonDropdownModel[];
  // cliniclist: CommonDropdownModel[];
  ApplicableGenderData: CommonDropdownModel[] = [];
  VisitTypeData: CommonDropdownModel[] = [];
  SoapNoteTypeData: CommonDropdownModel[] = [];
  public applicableGenderComponent: MatSelectComponent;
  facilityData: CommonDropdownModel[];
  cliniDisplayData: CommonDropdownModel[];
  confidentialtypelist: CommonDropdownModel[];
  BaseTemplateData: any = [];
  addCustomUser = (term) => ({ id: term, name: term });
  module: string = "SOAPNOTESTAMPLATE";
  dropdownSettings: IDropdownSettings = {};
  @ViewChild("tamplateSectionBlockDetail", { static: false })
  public tamplateSectionBlockDetail: TamplatesectionblockdetailComponent;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    ApplicableGender: new FormControl("", Validators.required),
    VisitType: new FormControl("", Validators.required),
    SoapNoteType: new FormControl(null),
    Clinic: new FormControl(null),
    Facility: new FormControl(null, Validators.required),
    Department: new FormControl(null),
    ConfidentailType: new FormControl(null),
    PrintTitle: new FormControl("", Validators.required),
    Nursing: new FormControl(""),
  });
  templateSectionBlockForm = new FormGroup({
    SectionblockPortletName: new FormControl("", Validators.required),
    CustomizedSectionName: new FormControl("", Validators.required),
    multipleColumninrow: new FormControl(null),
    ismandatorySigntamplate: new FormControl(null),
  });
  submitted = false;
  showAll: boolean = true;
  ShowFilter: boolean = false;
  tamplateSectionFormGroup: FormGroup;
  isDisabled: boolean = false;
  editMode: boolean = false;
  editRadio: boolean = false;
  isSerialized: boolean = false;
  isDisableRadio: boolean = false;
  usertenantid = this.commonmethod.getTokenValue("TenantId");
  // patientregistrationservice: any;

  constructor(private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public patientregistrationservice: PatientregistrationService,
    public fb: FormBuilder,
    public sharedService: SharedService,
    private soapnotestamplateService: SoapnotestamplateService,
    public commonmethod: CommonMethod) { }

  ngOnInit() {
    this.soapnotestamplateService
      .fetchOdata("", "baseTamplate")
      .then((response: any) => {
        this.BaseTemplateData = response.value;
        var isBase = this.BaseTemplateData.find((a) => a.baseTamplate == false);
        this.isDisabled = isBase.baseTamplate;
        // if(isBase) {
        //   // this.formGroup.get("BaseTempalte").disable();
        //   // this.formGroup.updateValueAndValidity();
        // }
      });

    //   this.getDepartment();
    //this.getClinic();
    this.getGender();
    this.getVisitType();
    this.getSoapNoteType();
    this.getConfidetionalData();
    this.getFacility();
    //this.getData();
    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "id",
      textField: "displayName",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 10,
      allowSearchFilter: this.ShowFilter,
    };
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.soapnotestamplateService
          .getSoapnotestamplate(id)
          .then((response) => {
            this.item = response;
            this.editableSoapNote(this.item.tenantId);
            this.editRadio = true;
            this.getFacility();
            this.item.facility = JSON.parse(this.item.facility);
            var fid = this.item.facility.map((x) => x.id);
            this.getDepartments(fid);
            this.formGroup.patchValue({
              VisitType: this.item.visitType,
              SoapNoteType: this.item.soapNoteType,
              ApplicableGender: this.item.applicableGender,
              Department: this.item.department,
              ConfidentailType: this.item.confidentialType,
              Clinic: this.item.clinic
            });

            if (!this.item.tamplatesectionblockdetail) {
              this.item.tamplatesectionblockdetail =
                new Array<TamplateSectionBlockDetailsModel>();
            }
          });
      } else {
        this.item = new SoapnotestamplateModel();
        this.item.status = "ACTIVE";
        this.editRadio = false;
        this.item.tamplatesectionblockdetail =
          new Array<TamplateSectionBlockDetailsModel>();
      }
    });
  }
  get f() {
    return this.formGroup.controls;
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
      if (
        this.Tamplatesectionblockdetail.listOfValueTable.isEditMode() ||
        this.Tamplatesectionblockdetail.checkDuplicate
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.templatesection")
        );
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute('disabled');
        return;
      }
      this.formGroup.controls["Name"].setValue(this.item.name);
      this.formGroup.controls["Facility"].setValue(this.item.facility);
      this.formGroup.markAllAsTouched();

      this.submitted = true;
      this.item.tamplatesectionblockdetail =
        this.tamplateSectionBlockDetail.getData();
      if (this.item.tamplatesectionblockdetail.length > 0) {
        for (var i = 0; i <= this.item.tamplatesectionblockdetail.length; i++) {
          if (this.item.tamplatesectionblockdetail[0].sectionblockPortletname ==
            ""
          ) {
            buttonElement.removeAttribute("disabled");
            (buttonElement as HTMLElement).removeAttribute('disabled');
            return;
            // this.item.tamplatesectionblockdetail[0].sectionblockPortletname = "00000000-0000-0000-0000-000000000000";
          }
        }
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.templatesection")
        );
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute('disabled');
        return;
      }
      if (this.formGroup.invalid) {

        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute('disabled');
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.facilityChoose")
        );
        return;
      }
      this.item.facility = JSON.stringify(this.item.facility);
      this.item.tamplatesectionblockdetail =
        this.tamplateSectionBlockDetail.getData();
      if (this.item.id) {
        this.item.tamplatesectionblockdetail =
          this.tamplateSectionBlockDetail.getData();
        this.soapnotestamplateService.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.updated")
            );
            buttonElement.removeAttribute("disabled");
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            buttonElement.removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected
            );
            if (rejected && rejected.errors)
              this.tamplateSectionBlockDetail.showError(rejected.errors);
          }
        );
      } else {
        this.soapnotestamplateService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.recordsave")
            );
            buttonElement.removeAttribute("disabled");
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            buttonElement.removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected
            );
            if (rejected && rejected.errors)
              this.tamplateSectionBlockDetail.showError(rejected.errors);
          }
        );
      }
    } catch (error) {
      buttonElement.removeAttribute("disabled");
    }
  }
  onBackClick() {
    this.backToList();
  }
  onSerializeTypeChange(item) {
    this.item.serialized = item.value;
    this.isSerialized = item.value;
  }
  step = 0;
  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }
  getGender() {
    // this.sharedService.fetch_Enum_From_PatientService("Gender").then((response) => {
    //   this.ApplicableGenderData = response;
    // });
    this.soapnotestamplateService
      .fetch_Enum("AppointmentGender")
      .then((response) => {
        this.ApplicableGenderData = response;
      });
  }
  getVisitType() {
    this.patientregistrationservice.fetch_Enum("ApplicableVisitType").then((response: any) => {
      this.VisitTypeData = response;
    });
  }

  getSoapNoteType() {
    //var Tenantid = this.commonmethod.getTokenValue("TenantId");
    this.sharedService.gettemplatetypelist("", "*", false).then((response: any) => {
      this.SoapNoteTypeData = response.value;
      if (response.value.find(x => x.displayName.toUpperCase() === "GENERAL")) {
        this.item.soapNoteType = response.value.find(x => x.displayName.toUpperCase() === "GENERAL")?.id;
        if (this.item.soapNoteType === "365c1d99-9547-48d9-90ba-a6e21efd1b8b") {
          this.isDisableRadio = true;
        }
      }
      console.log("Response Of Soap Note Type.....................", response.value);
    })

    // this.soapnotestamplateService.fetch_Enum("SoapNoteType").then((response) => {
    //   this.SoapNoteTypeData = response;
    // });

  }

  getConfidetionalData() {
    this.soapnotestamplateService
      .fetch_Enum("TemplateConfidentialType")
      .then((response) => {
        this.confidentialtypelist = response;
      });

    // this.soapnotestamplateService.fetch_Enum("Nursing").then((response) => {
    //   this.nursingDDLComponent.setDataSource(response);
    // });
  }

  getFacility() {
    this.sharedService.getFacilityList("", "").then((response: any) => {
      this.facilityData = response.value;
    });

    this.sharedService
      .getClinicList("locationTypeId eq 'CLINIC' ", "")
      .then((response: any) => {
        this.cliniDisplayData = response.value;
      });
  }

  onStatusChange(status) {
    this.item.status = status;
  }
  onCodeChange(code) {
    this.item.code = code;
  }
  ondepartmentSelection(id) {
    this.item.department = id;
    this.getClinic(id);
  }
  onclinicSelection(id) {
    this.item.clinic = id;
  }
  onconfidentialtypeSelection(event) {
    this.item.confidentialType = event;
  }
  onApplicableGenderSelection(id) {
    this.item.applicableGender = id;
  }
  onVisitTypeSelection(id) {
    this.item.visitType = id;
  }
  public async onSoapNoteTypeSelection(id) {
    this.item.soapNoteType = id;
    if (typeof id === "undefined" || id !== "365c1d99-9547-48d9-90ba-a6e21efd1b8b") {
      this.isDisableRadio = false;
      this.item.baseTamplate = false;
    } else {
      this.isDisableRadio = true;
      this.item.serialized = false;
      if (this.isDisableRadio) {
        //this.item.serialized = false;
        var tenantdata = await this.soapnotestamplateService.getSoapNoteTenantMaster("tenantId eq " + this.usertenantid + " and baseTamplate eq " + true, "*", false);
        var inPatientBaseTemplateData = tenantdata.value.find(x => x.visitType === "INPATIENT");
        if (inPatientBaseTemplateData !== undefined && this.item.id === inPatientBaseTemplateData.id) {
          this.item.baseTamplate = true;
        }
      }
    }
    //this.isDisableRadio = this.SoapNoteTypeData.find(x => x.id === id && x.displayName.toLocaleUpperCase() === "GENERAL" || typ) ? true : false;

  }
  onDepartmentspecific(item) {
    this.item.departmentSpecific = !item.departmentSpecific;
  }
  onClinicspecific(item) {
    this.item.clinicSpecific = !item.clinicSpecific;
  }
  public async onBasetamplatespecific(item) {
    this.item.baseTamplate = !item.baseTamplate;

    if (this.item.baseTamplate) {
      var tenantdata = await this.soapnotestamplateService.getSoapNoteTenantMaster("tenantId eq " + this.usertenantid + " and baseTamplate eq " + true, "*", false);
      var inPatientBaseTemplateData = tenantdata.value.find(x => x.visitType === "INPATIENT");
      console.log("InpatientTemplatedata...........", inPatientBaseTemplateData)
      var outPatientBaseTemplateData = tenantdata.value.find(x => x.visitType === "OUTPATIENT");
      console.log("OutpatientTemplatedata...........", outPatientBaseTemplateData);


      if (this.item.visitType === "INPATIENT") {
        if (inPatientBaseTemplateData !== undefined) {
          if (this.item && this.item.baseTamplate != null && this.item.baseTamplate && this.item.soapNoteType == "365c1d99-9547-48d9-90ba-a6e21efd1b8b") {
            var result = await this.commonmethod.SwalWithOkCancel(this.translationService.translate("SoapNoteTamplate.BaseTemplate"), this.translationService.translate("Swal.cancelButtonText"), this.translationService.translate("Swal.updateconfirmButtonText"));
            if (result === "ok") {
              this.item.baseTamplate = true;
            } else if (result === "cancel") {
              this.item.baseTamplate = false;
            }
          }
        }
        else {
          this.BaseTemplateData;
        }
      }
      if (this.item.visitType === "OUTPATIENT") {
        if (outPatientBaseTemplateData !== undefined) {
          if (this.item &&
            this.item.baseTamplate != null &&
            this.item.baseTamplate != false
          ) {
            var result = await this.commonmethod.SwalWithOkCancel(
              this.translationService.translate("SoapNoteTamplate.BaseTemplate"),
              this.translationService.translate("Swal.cancelButtonText"),
              this.translationService.translate("Swal.updateconfirmButtonText")
            );
            if (result === "ok") {
              this.item.baseTamplate = true;
            } else if (result === "cancel") {
              this.item.baseTamplate = false;
            }
          } else {
            this.BaseTemplateData;
          }
        }
      }
    }
  }

  onconfidential(item) {
    this.item.confidential = !item.confidential;
  }

  private backToList() {
    this.router.navigate(["cpoe/soapnotestemplate"]);
  }
  // getDepartment() {
  //   this.sharedService.getDepartmentList("", "").then((response: any) => {
  //     // this.departmentlist = response.value;
  //     this.departmentlistComponent.setDataSource(response.value);
  //   })
  // }
  // getClinic() {
  //   this.sharedService.getClinicList("locationTypeId eq 'CLINIC' ", "").then((response: any) => {
  //     // this.cliniclist = response.value
  //     this.cliniclistComponent.setDataSource(response.value);
  //   })
  // }
  getClinic(departmentId) {
    this.sharedService
      .getClinicRC(
        "departmentId eq " + departmentId,
        "id,name,displayName,departmentId,clinicId"
      )
      .then((response: any) => {
        response.value.forEach((element) => {
          if (element.clinicId != "00000000-0000-0000-0000-000000000000") {
            var data = this.cliniDisplayData.find(
              (x) => x.id == element.clinicId
            ).displayName;
            if (data) {
              element.displayName = data;
              element.name = data;
            }
          }
        });
        this.cliniclistComponent.setDataSource(response.value);
        if (response.value.length == 1) {
          this.item.clinic = response.value[0].id;
        }
      });
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;

    if (field.text == "name") {
      this.item.printTitle = this.item.name;
    }
  }
  onItemSelect(item: any) {
    var Ids = this.item.facility.map((x) => x.id);
    this.getDepartments(Ids);
  }
  onItemDeSelect(item: any) {
    var Ids = this.item.facility.map((x) => x.id);
    this.getDepartments(Ids);
  }
  onItemDeSelectAll(item: any) {
    this.getDepartments([]);
  }
  onSelectAll(item: any) {
    var Ids = item.map((x) => x.id);
    this.getDepartments(Ids);
  }
  getDepartments(facilityId) {
    if (facilityId.length > 0) {
      this.sharedService
        .getDepartmentList(
          "facilityId  in (" + facilityId + ")",
          "id,name,displayName,facilityId"
        )
        .then((response: any) => {
          this.departmentlistComponent.setDataSource(response.value);
          if (response.value.length == 1) {
            this.item.department = response.value[0].id;
            this.getClinic(this.item.department);
          }
        });
    } else {
      this.departmentlistComponent.setDataSource(null);
    }
  }
  editableSoapNote(tenantId) {
    var Tenantid = this.commonmethod.getTokenValue("TenantId");
    if (tenantId == "00000000-0000-0000-0000-000000000000") {
      if (Tenantid == "00000000-0000-0000-0000-000000000000") {
        this.editMode = false;
      } else {
        this.editMode = true;
      }
    }
  }

  //// onNursingSelection(event) {
  ////   this.item.nursing = event
  //// }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      this.onBackClick();
    } else if (event.ctrlKey && event.code === "KeyS") {
      event.preventDefault();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setTimeout(() => {
        const saveButton = document.querySelector('button[type="submit"]') as HTMLElement;
        if (saveButton) {
          this.formGroup.markAllAsTouched();
          this.formGroup.updateValueAndValidity();
          const mockEvent = { target: saveButton, srcElement: saveButton };
          this.save(mockEvent);
        }
      }, 50);
    } else if (event.altKey && event.shiftKey && event.code === "KeyX") {
      event.preventDefault();
      this.onBackClick();
    }
  }
}

import { DatePipe, DecimalPipe } from "@angular/common";
import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { AngularEditorConfig } from "@kolkov/angular-editor";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import jwt_decode from "jwt-decode";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  InlineEditableTableComponent,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";

import { labresultentry } from "../../../models/lab-result-entry";
import {
  OrderdetailModal,
  previousResult,
  ResultEnryModel,
  sendDetails,
} from "../../../models/requisitions-model";
import { InvestigationService } from "../../../services/investigation-service";
import { RequisitionsEntryService } from "../../../services/requisitions-entry-service";
import { SharedService } from "../../../services/shared.service";
import { SpecimenService } from "../../../services/specimen-service";
import { InvestigationReportPrintComponent } from "./../investigation-report-print/investigation-report-print.component";
import { DomSanitizer } from "@angular/platform-browser";
import { IDropdownSettings } from "ng-multiselect-dropdown";
import Swal from 'sweetalert2';

@Component({
  selector: "lab-lab-result-entry",
  templateUrl: "./lab-result-entry.component.html",
  styleUrls: ["./lab-result-entry.component.scss"],
})
export class LabResultEntryComponent implements OnInit {
  //@ViewChild("InvestigationTable", { static: true }) private tableComponent: TableComponent;
  @ViewChild("InvestigationTable", { static: true })
  public InvestigationTable: InlineEditableTableComponent;
  private tableComponent: TableComponent;
  @Input() certifiedFalg: boolean;
  @Input() item: labresultentry;
  @Output() onCloseModel = new EventEmitter<any>();
  @ViewChild("printInvestigation", { static: false })
  printInvestigation: InvestigationReportPrintComponent;
  @ViewChild("listTable", { static: true })
  private tableComponentPrevious: TableComponent;
  @ViewChild("textFilemodalContent", { static: true })
  textFilemodalContent: TemplateRef<any>;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("templatemodalContent", { static: true })
  templatemodalContent: TemplateRef<any>;
  resultEntrys = new ResultEnryModel();
  modalReference: NgbModalRef;
  isFileUploaded: boolean = false;
  maxFileSizeMB: number = 15; // Max file size limit (15MB)
  errorMessage: string = "";

  // resultEntry:RequisitionsModel=new RequisitionsModel();

  data: ResultEnryModel[] = [];
  employeelistData: any = [];
  technicianlistData: any[] = [];
  isEdit: boolean = false;
  text: string = "requisitions";
  customLargeWidth = "650px";
  searchShow = false;
  PointOfSaleAllFilter = "ALL";
  investigationList: any;
  investigationResultList: any;

  filteredCodedDataList: any;
  templateData: any;
  allTemplateData: any;
  templateDropDown: any;

  private regex: RegExp = new RegExp(/^[0-9.*()\-{}%<:>\[\]\/]*?\d{0,5}$/g);
  private specialKeys: Array<string> = [
    "Backspace",
    "Tab",
    "End",
    "Home",
    "ArrowLeft",
    "ArrowRight",
    "Del",
    "Delete",
  ];
  certifiedArray = new FormArray([]);
  formGroup = new FormGroup({
    EntryRemarks: new FormControl(null),
    certifiedRemark: this.certifiedArray,
    uom: new FormControl(null),
    uomName: new FormControl(null),
    doctorName: new FormControl(Validators.required),
    technicianName: new FormControl(),
  });

  templateId = new FormControl(null);

  @Input() isCertified: boolean = false;
  @Input() isResultCertification: boolean = false;
  @Input() isparameterExist: boolean = false;

  filtervalue: string;
  IsAllCertified: boolean;

  labResult: string = "";
  resultEntry: any;
  NormalRange = "";
  PreviousResult = "";

  selectedInvTitle: string;
  VolumeUomData: any = [];
  filteredUOMDataList: any;
  specialityData: any = [];
  allItemCertified: any;
  public resolveDataCnt: number = 0;
  public totalInvestigation: number = 0;
  parameterData: any = [];

  jsonvalue: any;
  patientList: any;

  uomData: any = [];
  departmentData: CommonDropdownModel[] = [];
  facilityData: CommonDropdownModel[] = [];
  clinicData: CommonDropdownModel[] = [];
  ganderdata: CommonDropdownModel[];
  CodedDataList: CommonDropdownModel[] = [];
  InvestigationData: CommonDropdownModel[] = [];
  childInvestigationData: CommonDropdownModel[] = [];
  SpecimenSampleData: CommonDropdownModel[] = [];
  ServiceTypeData: CommonDropdownModel[] = [];
  previousResultData: previousResult[] = [];
  oldData: any[] = [];

  specimenSempleName: string = "";
  config: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: "95%",
    minHeight: "20rem",
    placeholder: "Enter text here...",
    translate: "no",
    customClasses: [
      {
        name: "quote",
        class: "quote",
      },
      {
        name: "redText",
        class: "redText",
      },
      {
        name: "titleText",
        class: "titleText",
        tag: "h1",
      },
    ],
  };
  freeTextData: string;
  templateTextData: string;
  IsAllRepeat: boolean;
  allItemRepeat: string;
  investigationPopUp: string;

  alldata: any;
  actionColumns: TableActionColumn[] = [
    {
      icon: "",
      // title: "PointOfSale.PreviousResult",
      title: (this.labResult = this.translationService.translate(
        "PointOfSale.PreviousResult"
      )),
      click: (row: any) => {
        this.previousrange = true;
        this.normalrange = false;

        this.Modalpopup(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return row.result;
      },
    },
    {
      icon: "",
      // title: "PointOfSale.NormalRange",
      title: (this.labResult = this.translationService.translate(
        "PointOfSale.NormalRange"
      )),
      click: (row: any) => {
        this.normalrange = true;
        this.previousrange = false;

        this.Modalpopup(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return false;
      },
    },
  ];
  contentdata: any;
  htmltopdfstring: any;
  fileNameOfPdf: string;
  ToUserMail: any;
  htmlHeaderData: any;
  normalrange: boolean;
  previousrange: boolean;
  headerstring: string;
  footerstring: string;
  currentdate: string;
  printBy: any;
  htmlstylestring: string;
  pageCss: string;
  hostUrl: string;
  Allowedtype: any;
  profileData: any;
  isLabConfigBasic: boolean = true;
  selectedSmsEmployeeNames: any;
  selectedTechnicianName: any;
  showAll = true;

  dropdownSettings: IDropdownSettings = {
    singleSelection: true,
    defaultOpen: false,
    idField: "id",
    textField: "name",
    selectAllText: "Select All",
    unSelectAllText: "UnSelect All",
    enableCheckAll: this.showAll,
    itemsShowLimit: 4,
    allowSearchFilter: true,
    maxHeight: 100,
  };
  showCertificationDiv: boolean = false;

  constructor(
    private router: Router,
    private sharedservice: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private requisitionsEntryService: RequisitionsEntryService,
    private investigationService: InvestigationService,
    public specimenService: SpecimenService,
    public commonmethod: CommonMethod,
    public common: CommonMethod,
    private datePipe: DatePipe,
    private _decimalPipe: DecimalPipe,
    public sharedService: SharedService,
    //public modalService: NgbModal,
    private activatedRoute: ActivatedRoute,
    private sanitizer: DomSanitizer,
    private cdr: ChangeDetectorRef
  ) {
    this.hostUrl = window.location.origin;
    if (
      activatedRoute &&
      activatedRoute.snapshot &&
      activatedRoute.snapshot.url &&
      activatedRoute.snapshot.url.find((x) => x.path == "certification")
    ) {
      this.isCertified = true;
    }
    if (
      activatedRoute &&
      activatedRoute.snapshot &&
      activatedRoute.snapshot.url &&
      activatedRoute.snapshot.url.find((x) => x.path == "result-rectification")
    ) {
      this.isResultCertification = true;
    }
  }

  ngOnInit(): void {
    const currentUrl = window.location.href;
    if (currentUrl.includes("certification")) {
      this.showCertificationDiv = true;
      console.log('This URL contains "certification"');
    } else {
      this.showCertificationDiv = false;
    }
    this.employeeList();
    let labConfig = this.commonmethod.getTokenValue("LabConf");
    this.isLabConfigBasic = labConfig && labConfig == "BASIC";
    this.isFileUploaded = true;

    fetch("/assets/images/pdfcss/pdfGeneration.scss")
      .then((response) => response.text())
      .then((data) => {
        var css = data.split(/\r\n/);
        this.pageCss = css.join("");
      });

    // if(!this.item) {
    //   this.item = this.requisitionsEntryService.itemlabresultentry;
    // } else {
    //   this.activatedRoute.params.subscribe((params) => {
    //     var id = params["id"];
    //   });
    // }

    this.activatedRoute.params.subscribe(async (params) => {
      var id = params["id"];
      var sampleNumber = params["SampleNumber"];
      if (id) {
        await this.EditDataMapping(id, sampleNumber);
        this.bindcompo();
        if (this.isLabConfigBasic) {
          this.allItemCertified = this.item?.certified;
        } else {
          this.allItemCertified =
            this.item?.requisitionorderEntryDtl.find(
              (x) => x.code == sampleNumber
            )?.requisitionStatus &&
              this.item?.requisitionorderEntryDtl.find(
                (x) => x.code == sampleNumber
              )?.requisitionStatus == "RESULTCERTIFIED"
              ? true
              : false;
        }
        this.allItemRepeat = this.item?.repeat;
      }
    });

    if (this.parameterData.length == 0) {
      this.isparameterExist = true;
    }

    this.jsonvalue = location.origin.toString() + "/login";
  }

  async employeeList() {
    try {
      const response: any = await this.sharedService.fetchOdata("", "");
      // const response2: any = await this.sharedService.getTechnicianlist();
      await this.sharedService.getTechnicianlist().then((response: any) => {
        this.technicianlistData = response;
      });

      if (response && Array.isArray(response.value)) {
        this.employeelistData = response.value;
        console.log("API call data:", this.employeelistData); // Log after setting data
      } else {
        console.error("API response structure is not as expected:", response);
      }
    } catch (error) {
      console.error("Error fetching employee list:", error); // Log any errors that occur
    }
  }

  onItemSelect(event: any) {
    if (event && event.id) {
      this.selectedSmsEmployeeNames = event.id;
    }
    else {
      this.selectedSmsEmployeeNames = "00000000-0000-0000-0000-000000000000";
    }
    console.log("this.selectedSmsEmployeeNames", this.selectedSmsEmployeeNames);
  }

  onTechnicianSelect(event: any) {
    if (event && event.id) {
      this.selectedTechnicianName = event.id;
    }
    else {
      this.selectedTechnicianName = "00000000-0000-0000-0000-000000000000";
    }
  }

  private async EditDataMapping(id: string, sampleNumber: string) {
    await this.requisitionsEntryService
      .getrequisitionentry(id)
      .then(async (response: any) => {
        var pateintIds = response.patientId;
        await this.EditMasterData(pateintIds)
          .then(() => {
            const patientName = this.patientList.find(
              (x) => x.id === response.patientId
            );
            if (patientName) {
              response.name = patientName.displayName;
              response.code = patientName.code;
              const genderId = this.ganderdata.find(
                (x) => x.id === patientName.gender
              );
              if (genderId) {
                response.gender = genderId.displayName;
              } else {
                response.gender = "";
              }
              if (patientName.dob) {
                response.AgeCalculate = this.common.CalculateAgeGender(
                  patientName.dob,
                  response.gender
                );
              }
            }
            const facility = this.facilityData.find(
              (x) => x.id === response.facilityId
            );
            if (facility) {
              if (facility.displayName)
                response.facilityName = facility.displayName;
              else response.facilityName = facility.name;
            } else {
              response.facilityName = "";
            }
            if (
              response.departmentId != "00000000-0000-0000-0000-000000000000"
            ) {
              const department = this.departmentData.find(
                (x) => x.id === response.departmentId
              );
              if (department) {
                if (department.displayName)
                  response.departmentName = department.displayName;
                else response.departmentName = department.name;
              } else {
                response.departmentName = "";
              }
            }
            if (response.clinicId != "00000000-0000-0000-0000-000000000000") {
              const clinic = this.clinicData.find(
                (x) => x.id === response.clinicId
              );
              if (clinic) {
                if (clinic.displayName)
                  response.clinicName = clinic.displayName;
                else response.clinicName = clinic.name;
              } else {
                response.clinicName = "";
              }
            }
            if (!this.isLabConfigBasic) {
              response.requisitionorderEntryDtl =
                response.requisitionorderEntryDtl.filter(
                  (x) => x.code == sampleNumber
                );
            }

            /*  let reqId = response.requisitionorderEntryDtl.find(x => x.requisitionentryId)?.requisitionentryId;
             console.log("reqId", reqId);
 
             if(reqId) {
               this.sharedService.fetchOdataResultEntryData("RequisitionEntryId eq " + reqId, "").then((response) => {
                 // Success
                 console.log("response check ", response);
               })
                 .catch((error) => {
                   console.error('Fetch failed:', error);
                 });
             } */

            this.item = response;
            this.item.dtlSampleNumber = sampleNumber;
            this.item.resultRemark ??= "";
          })
          .then(() => {
            if (
              this.item.requisitionorderEntryDtl.filter(
                (x) => x.profileId != "00000000-0000-0000-0000-000000000000"
              )?.length > 0
            ) {
              var profileId = new Set(
                this.item.requisitionorderEntryDtl.map((x) => x.profileId)
              );

              var ids = Array.from(profileId);
              return this.sharedservice
                .getAllInvestigationListDistinct(ids)
                .then((res) => {
                  this.profileData = res;
                });
            }
          });
      });
  }

  private EditMasterData(pateintId: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getPatientListDistinct(pateintId),
        this.sharedservice.fetch_Enum_From_PatientService("Gender"),
        this.sharedservice.getDepartmentList("", ""),
        this.sharedservice.getFacilityList("", ""),
        this.sharedservice.getClinicList("", ""),
      ]).then(function (response: any) {
        current.patientList = response[0];
        current.ganderdata = response[1];
        current.departmentData = response[2].value;
        current.facilityData = response[3].value;
        current.clinicData = response[4].value;
        resolve();
      });
    });
  }

  disable() {
    if (this.data.length == 1) {
      this.formGroup.controls["EntryRemarks"].disable();
    } else {
      this.formGroup.controls["EntryRemarks"].enable();
    }
  }

  getCoded(id: string) {
    if (this.CodedDataList.some((e) => e.id === id)) {
      return this.CodedDataList.find((x) => x.id === id).displayName;
    } else {
      return id;
    }
  }

  public findFormula(event, row) {
    // Update the current row's result first
    row.result = event.target.value;

    // Helper function to get current value
    const getCurrentValue = (id: string): number => {
      // First try to get from current data model
      const dataRow = this.data.find(
        (x) =>
          x.investigationId == id ||
          x.parameterId == id ||
          (x.parameterId && x.parameterId.toString() == id)
      );
      if (dataRow && dataRow.result) {
        return Number(dataRow.result) || 0;
      }

      // Fallback to DOM element
      const element = document.getElementById("f_" + id);
      if (element) {
        return Number(element["value"]) || 0;
      }
      return 0;
    };

    var all = this.investigationList;
    if (all.length > 0) {
      for (let formulaRow of all) {
        if (formulaRow.derivedResults.derivedResultList.length > 0) {
          let formula_array = JSON.parse(
            formulaRow.derivedResults.derivedResultList[0].formula
          );
          let generated_formula = "";

          for (let index in formula_array) {
            if (
              formula_array[index].length > 1 &&
              !Number(formula_array[index])
            ) {
              let value = getCurrentValue(formula_array[index]);
              generated_formula += value;
            } else {
              generated_formula += formula_array[index];
            }
          }

          generated_formula = generated_formula.replace(/x/gi, "*");

          if (generated_formula && generated_formula !== "0/0") {
            let formula_value = eval.call(this, generated_formula);
            const calculatedResult = this._decimalPipe.transform(
              Number(formula_value),
              "1.2-2"
            );

            // Update data model
            const dataRow = this.data.find(
              (x) => x.investigationId == formulaRow.id
            );
            if (dataRow) {
              dataRow.result = calculatedResult;
              dataRow.entered = calculatedResult && calculatedResult !== "";
            }

            // Update DOM
            const targetElement = document.getElementById("f_" + formulaRow.id);
            if (targetElement) {
              targetElement["value"] = calculatedResult;
            }
          }
        }

        // Apply the same fix to parameter investigations
        if (
          formulaRow.resultEntryConfigurationDetail?.resultEntryParameter
            ?.length > 0
        ) {
          let parameterall =
            formulaRow.resultEntryConfigurationDetail.resultEntryParameter;
          for (let row1 in parameterall) {
            if (
              parameterall[row1].investigation.derivedResults.derivedResultList
                .length > 0
            ) {
              let formula_array = JSON.parse(
                parameterall[row1].investigation.derivedResults
                  .derivedResultList[0].formula
              );
              let generated_formula = "";

              for (let index in formula_array) {
                if (
                  formula_array[index].length > 1 &&
                  !Number(formula_array[index])
                ) {
                  let value = getCurrentValue(formula_array[index]);
                  generated_formula += value;
                } else {
                  generated_formula += formula_array[index];
                }
              }

              generated_formula = generated_formula.replace(/x/gi, "*");

              if (generated_formula && generated_formula !== "0/0") {
                let formula_value = eval.call(this, generated_formula);
                const calculatedResult = this._decimalPipe.transform(
                  Number(formula_value),
                  "1.2-2"
                );

                let dataRow = this.data.find(
                  (x) =>
                    x.parameterId ==
                    parameterall[row1].investigation.investigationCode
                );
                if (dataRow) {
                  dataRow.result = calculatedResult;
                  dataRow.entered = calculatedResult && calculatedResult !== "";
                }
                dataRow = this.data.find(
                  (x) => x.parameterId == parameterall[row1].investigation.id
                );
                if (dataRow) {
                  dataRow.result = calculatedResult;
                  dataRow.entered = calculatedResult && calculatedResult !== "";
                }

                const targetElement = document.getElementById(
                  "f_" + parameterall[row1].investigation.id
                );
                if (targetElement) {
                  targetElement["value"] = calculatedResult;
                }
              }
            }
          }
        }

        // Apply the same fix to profile investigations
        if (formulaRow.investigationHierarchies?.length > 0) {
          let profileall = formulaRow.investigationHierarchies;
          for (let row2 in profileall) {
            if (
              profileall[row2].investigation.derivedResults.derivedResultList
                .length > 0
            ) {
              let formula_array = JSON.parse(
                profileall[row2].investigation.derivedResults
                  .derivedResultList[0].formula
              );
              let generated_formula = "";

              for (let index in formula_array) {
                if (
                  formula_array[index].length > 1 &&
                  !Number(formula_array[index])
                ) {
                  let value = getCurrentValue(formula_array[index]);
                  generated_formula += value;
                } else {
                  generated_formula += formula_array[index];
                }
              }

              generated_formula = generated_formula.replace(/x/gi, "*");

              if (generated_formula && generated_formula !== "0/0") {
                let formula_value = eval.call(this, generated_formula);
                const calculatedResult = this._decimalPipe.transform(
                  Number(formula_value),
                  "1.2-2"
                );

                const dataRow = this.data.find(
                  (x) => x.investigationId == profileall[row2].investigation.id
                );
                if (dataRow) {
                  dataRow.result = calculatedResult;
                  dataRow.entered = calculatedResult && calculatedResult !== "";
                }

                const targetElement = document.getElementById(
                  "f_" + profileall[row2].investigation.id
                );
                if (targetElement) {
                  targetElement["value"] = calculatedResult;
                }
              }
            }
          }
        }
      }
    }
  }

  public bindcompo() {
    this.InvestigationTable.bind(
      () =>
        new Promise((resolve, reject) => {
          this.data = [];
          console.log(this.item);
          if (this.item) {
            var investigationIds = this.item?.requisitionorderEntryDtl?.map(
              (x) => x.investigationId
            );
            this.BindMasterData(investigationIds, this.item.id)
              .then(() => {
                this.oldData = this.investigationResultList;
                this.totalInvestigation =
                  this.item.requisitionorderEntryDtl.length;
                this.item.requisitionorderEntryDtl.forEach(
                  (element: OrderdetailModal, index) => {
                    var resultEntry = new ResultEnryModel();
                    var srno = index + 1;
                    resultEntry.sampleNumber = this.item.sampleNumber;
                    const inv = this.investigationList[index];
                    if (inv) {
                      if (
                        this.investigationResultList &&
                        this.investigationResultList.length > 0
                      ) {
                        if (
                          (this.investigationResultList.length > 0 &&
                            this.investigationResultList[0].base64LogoString ==
                            null) ||
                          this.investigationResultList[0].base64LogoString ==
                          "undefined" ||
                          this.investigationResultList[0].base64LogoString == ""
                        )
                          this.investigationResultList[0].base64LogoString = "";
                        else {
                          this.investigationResultList[0].base64LogoString =
                            this.sanitizer.bypassSecurityTrustUrl(
                              this.investigationResultList[0].base64LogoString
                            );
                        }
                        const fileLabel = document.getElementById("fileLabel");
                        if (fileLabel) {
                          fileLabel.innerText =
                            this.investigationResultList[0].uploadFileName;
                        }
                        if (
                          this.investigationResultList &&
                          this.investigationResultList[0].uploadFileName ===
                          null
                        ) {
                          fileLabel.innerText = "Choose file";
                        }
                        this.resultEntrys.uploadFileName =
                          this.investigationResultList[0].uploadFileName;
                        /*--- on saved requisition then this condition will work ----- */
                        this.investigationResultList.sort(
                          (a, b) => a.srNo - b.srNo
                        );
                        this.isEdit = true;
                        if (inv.investigationHierarchies.length > 0) {
                          /*----------- when investigation is profile ----- */
                          this.investigationResultList.sort(
                            (a, b) => a.sequence - b.sequence
                          );
                          var parameterIds = this.investigationResultList.map(
                            (k) => k.parameterId
                          );
                          var profileIdIds = this.investigationResultList.map(
                            (k) => k.profileId
                          );
                          var investigationIdIds =
                            this.investigationResultList.map(
                              (k) => k.investigationId
                            );
                          var invIds = [];
                          invIds.push(parameterIds);
                          invIds.push(profileIdIds);
                          invIds.push(investigationIdIds);
                          this.investigationResultList.forEach(
                            (elementProfile) => {
                              if (
                                inv.investigationHierarchies.some(
                                  (e) =>
                                    e.childInvestigation ===
                                    elementProfile.investigationId &&
                                    elementProfile.profileId !=
                                    "00000000-0000-0000-0000-000000000000"
                                )
                              ) {
                                var resultEntryProfile = new ResultEnryModel();
                                resultEntryProfile.packageId =
                                  elementProfile.packageId;
                                resultEntryProfile.parameterId =
                                  elementProfile.parameterId;
                                resultEntryProfile.sampleNumber =
                                  this.item.sampleNumber;
                                if (this.InvestigationData) {
                                  //var _invParameter = this.InvestigationData.find(x => x.id === elementProfile.parameterId);
                                  //resultEntryProfile.parameterName = _invParameter ? _invParameter.name : "";
                                  if (
                                    elementProfile.parameterId !=
                                    "00000000-0000-0000-0000-000000000000"
                                  ) {
                                    resultEntryProfile.parameterName =
                                      elementProfile.investigation.displayName;
                                  }
                                  if (
                                    elementProfile.profileId !=
                                    "00000000-0000-0000-0000-000000000000"
                                  ) {
                                    //var _invprofile = this.InvestigationData.find(x => x.id === elementProfile.profileId);
                                    //resultEntryProfile.profileName = _invprofile ? _invprofile.name : "";
                                    resultEntryProfile.profileName =
                                      inv.displayName;
                                  }
                                  //var _inv = this.InvestigationData.find(x => x.id === elementProfile.investigationId);
                                  //resultEntryProfile.investigationName = _inv ? _inv.name : "";
                                  var _inv = inv.investigationHierarchies.find(
                                    (x) =>
                                      x.childInvestigation ===
                                      elementProfile.investigationId
                                  );
                                  resultEntryProfile.investigationName = _inv
                                    ? _inv.investigation.displayName
                                    : "";
                                  resultEntryProfile.investigationId =
                                    elementProfile.investigationId;
                                }
                                if (this.uomData.length > 0) {
                                  resultEntryProfile.uom = elementProfile.uom;
                                  var uomName = this.uomData.find(
                                    (x) => x.id === elementProfile.uom
                                  );
                                  resultEntryProfile.uomName = uomName
                                    ? uomName.name
                                    : "";
                                  //resultEntryProfile.uomName = this.VolumeUomData.filter(uomName)[0].displayName;
                                  resultEntryProfile.filteredUOMDataList =
                                    this.VolumeUomData;
                                }

                                resultEntryProfile.specimen =
                                  elementProfile.specimen;
                                resultEntryProfile.profileId =
                                  elementProfile.profileId;
                                resultEntryProfile.id = elementProfile.id;
                                resultEntryProfile.result =
                                  elementProfile.result;
                                resultEntryProfile.entryRemarks =
                                  elementProfile.entryRemarks;
                                resultEntryProfile.certifiedRemark =
                                  elementProfile.certifiedRemark;
                                resultEntryProfile.entered =
                                  elementProfile.entered;
                                resultEntryProfile.certified =
                                  elementProfile.certified;
                                resultEntryProfile.certifiedBy =
                                  elementProfile.certifiedBy;
                                resultEntryProfile.technicianId =
                                  elementProfile.technicianId;
                                resultEntryProfile.repeat =
                                  elementProfile.repeat;
                                resultEntryProfile.dbcertified =
                                  elementProfile.certified;
                                resultEntryProfile.rectify =
                                  elementProfile.rectify;
                                if (
                                  inv.derivedResults.derivedResultList.length >
                                  0
                                ) {
                                  resultEntryProfile.derivedFormula = true;
                                }
                                resultEntryProfile.derivedFormulaID =
                                  elementProfile.investigationId;
                                console.log("vvv111");
                                resultEntryProfile.requisitionentryId =
                                  this.item.id;
                                if (elementProfile.investigation != null)
                                  if (
                                    elementProfile.investigation
                                      .resultEntryConfigurationDetail
                                  ) {
                                    resultEntryProfile.resultEntryConfigurationDetail =
                                      elementProfile.investigation.resultEntryConfigurationDetail;
                                    resultEntryProfile.resultType =
                                      elementProfile.investigation.resultEntryConfigurationDetail.resultType;
                                    if (
                                      elementProfile.investigation
                                        .resultEntryConfigurationDetail
                                        .resultType == "CODEDELEMENT"
                                    ) {
                                      this.filteredCodedDataList =
                                        elementProfile.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(
                                          (x) => !this.CodedDataList.includes(x)
                                        );

                                      resultEntryProfile.filteredCodedDataList =
                                        this.getFilteredData(
                                          this.filteredCodedDataList
                                        );
                                      resultEntryProfile.isDDl = true;
                                      resultEntryProfile.isText = false;
                                      resultEntryProfile.isFILE = false;
                                      resultEntryProfile.isTemplate = false;
                                    } else if (
                                      elementProfile.investigation
                                        .resultEntryConfigurationDetail
                                        .resultType == "TEXT"
                                    ) {
                                      resultEntryProfile.isDDl = false;
                                      resultEntryProfile.isText = true;
                                      resultEntryProfile.isFILE = false;
                                      resultEntryProfile.type = "text";
                                      resultEntryProfile.isTemplate = false;
                                    } else if (
                                      elementProfile.investigation
                                        .resultEntryConfigurationDetail
                                        .resultType == "TEXTFILE"
                                    ) {
                                      resultEntryProfile.isDDl = false;
                                      resultEntryProfile.isText = false;
                                      resultEntryProfile.isFILE = true;
                                      resultEntryProfile.isTemplate = false;
                                      resultEntryProfile.type = "text";
                                    } else if (
                                      elementProfile.investigation
                                        .resultEntryConfigurationDetail
                                        .resultType == "TEMPLATE"
                                    ) {
                                      resultEntryProfile.isDDl = false;
                                      resultEntryProfile.isText = false;
                                      resultEntryProfile.isFILE = false;
                                      resultEntryProfile.isTemplate = true;
                                      resultEntryProfile.templateData =
                                        elementProfile.investigation.resultEntryConfigurationDetail.resultEntryTemplate;
                                      resultEntryProfile.type = "text";
                                    } else {
                                      resultEntryProfile.isDDl = false;
                                      resultEntryProfile.isText = false;
                                      resultEntryProfile.isFILE = false;
                                      resultEntryProfile.isTemplate = false;
                                      resultEntryProfile.type = "number";
                                    }
                                  } else {
                                    resultEntryProfile.isDDl = false;
                                    resultEntryProfile.isText = false;
                                    resultEntryProfile.isFILE = false;
                                    resultEntryProfile.isTemplate = false;
                                  }
                                resultEntryProfile.srNo = elementProfile.srNo;
                                this.data.push(resultEntryProfile);
                              }
                            }
                          );
                          // this.resolveDataCnt = this.resolveDataCnt + 1;
                          // if (this.resolveDataCnt >= this.totalInvestigation) {
                          //   resolve(this.data);
                          //   this.disable();
                          // }
                        } else {
                          /*---- when investigation is no profile when it may be direct or with paramter ---- */
                          if (
                            this.investigationResultList &&
                            this.investigationResultList.length > 0
                          ) {
                            this.investigationResultList.sort(
                              (a, b) => a.srNo - b.srNo
                            );
                            var parameterIds = this.investigationResultList.map(
                              (k) => k.parameterId
                            );
                            var profileIdIds = this.investigationResultList.map(
                              (k) => k.profileId
                            );
                            var investigationIdIds =
                              this.investigationResultList.map(
                                (k) => k.investigationId
                              );
                            var invIds = [];
                            invIds.push(parameterIds);
                            invIds.push(profileIdIds);
                            invIds.push(investigationIdIds);
                            this.investigationResultList.forEach(
                              (elementProfile) => {
                                /*-------- This loop will give you all investigation with direct and paramters and profile names ---- */
                                var resultEntryProfile = new ResultEnryModel();
                                resultEntryProfile.sampleNumber =
                                  this.item.dtlSampleNumber;
                                if (inv.id === elementProfile.investigationId) {
                                  if (
                                    elementProfile.parameterId !=
                                    "00000000-0000-0000-0000-000000000000"
                                  ) {
                                    resultEntryProfile.parameterName =
                                      elementProfile.investigation.displayName;
                                  }

                                  if (
                                    elementProfile.profileId !=
                                    "00000000-0000-0000-0000-000000000000"
                                  ) {
                                    resultEntryProfile.profileName =
                                      this.profileData?.length > 0
                                        ? this.profileData.find(
                                          (x) =>
                                            x.id == elementProfile.profileId
                                        )?.displayName
                                        : "";
                                  }

                                  // if (elementProfile.investigation != null) {
                                  //   resultEntryProfile.investigationName = elementProfile.investigation.displayName;
                                  // } else {
                                  //   resultEntryProfile.investigationName = inv.displayName
                                  // }

                                  if (
                                    inv.id === elementProfile.investigationId
                                  ) {
                                    resultEntryProfile.investigationName =
                                      inv.displayName;
                                  }

                                  resultEntryProfile.investigationId =
                                    elementProfile.investigationId;
                                  if (this.uomData.length > 0) {
                                    resultEntryProfile.uom = elementProfile.uom;
                                    var uomName = this.uomData.find(
                                      (x) => x.id === elementProfile.uom
                                    );
                                    resultEntryProfile.uomName = uomName
                                      ? uomName.name
                                      : "";

                                    // resultEntryProfile.uomName = this.VolumeUomData.filter(uomName)[0].displayName;
                                    resultEntryProfile.filteredUOMDataList =
                                      this.VolumeUomData;
                                  }
                                  resultEntryProfile.specimen =
                                    elementProfile.specimen;
                                  resultEntryProfile.parameterId =
                                    elementProfile.parameterId;
                                  resultEntryProfile.profileId =
                                    elementProfile.profileId;
                                  resultEntryProfile.packageId =
                                    elementProfile.packageId;
                                  resultEntryProfile.id = elementProfile.id;
                                  resultEntryProfile.investigationId =
                                    elementProfile.investigationId;
                                  resultEntryProfile.result =
                                    elementProfile.result;
                                  resultEntryProfile.entryRemarks =
                                    elementProfile.entryRemarks;
                                  resultEntryProfile.certifiedRemark =
                                    elementProfile.certifiedRemark;
                                  resultEntryProfile.entered =
                                    elementProfile.entered;
                                  resultEntryProfile.certified =
                                    elementProfile.certified;
                                  resultEntryProfile.certifiedBy =
                                    elementProfile.certifiedBy;
                                  resultEntryProfile.technicianId =
                                    elementProfile.technicianId;
                                  resultEntryProfile.repeat =
                                    elementProfile.repeat;
                                  resultEntryProfile.dbcertified =
                                    elementProfile.certified;
                                  resultEntryProfile.rectify =
                                    elementProfile.rectify;
                                  if (
                                    elementProfile?.investigation
                                      ?.derivedResults?.derivedResultList
                                      .length > 0
                                  ) {
                                    resultEntryProfile.derivedFormula = true;
                                  }
                                  resultEntryProfile.derivedFormulaID =
                                    elementProfile.investigationId;
                                  console.log("2222");
                                  resultEntryProfile.requisitionentryId =
                                    this.item.id;
                                  ////if (elementProfile.investigation != null)
                                  if (
                                    elementProfile.investigation
                                      ?.resultEntryConfigurationDetail
                                  ) {
                                    resultEntryProfile.resultEntryConfigurationDetail =
                                      elementProfile.investigation.resultEntryConfigurationDetail;
                                    resultEntryProfile.resultType =
                                      elementProfile.investigation.resultEntryConfigurationDetail.resultType;
                                    if (
                                      elementProfile.investigation
                                        .resultEntryConfigurationDetail
                                        .resultType == "CODEDELEMENT"
                                    ) {
                                      this.filteredCodedDataList =
                                        elementProfile.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(
                                          (x) => !this.CodedDataList.includes(x)
                                        );
                                      resultEntryProfile.filteredCodedDataList =
                                        this.getFilteredData(
                                          this.filteredCodedDataList
                                        );
                                      resultEntryProfile.isDDl = true;
                                      resultEntryProfile.isText = false;
                                      resultEntryProfile.isFILE = false;
                                      resultEntryProfile.isTemplate = false;
                                    } else if (
                                      elementProfile.investigation
                                        .resultEntryConfigurationDetail
                                        .resultType == "TEXT"
                                    ) {
                                      resultEntryProfile.isDDl = false;
                                      resultEntryProfile.isText = true;
                                      resultEntryProfile.isFILE = false;
                                      resultEntryProfile.isTemplate = false;
                                      resultEntryProfile.type = "text";
                                    } else if (
                                      elementProfile.investigation
                                        .resultEntryConfigurationDetail
                                        .resultType == "TEXTFILE"
                                    ) {
                                      resultEntryProfile.isDDl = false;
                                      resultEntryProfile.isText = false;
                                      resultEntryProfile.isFILE = true;
                                      resultEntryProfile.isTemplate = false;
                                      resultEntryProfile.type = "text";
                                    } else if (
                                      elementProfile.investigation
                                        .resultEntryConfigurationDetail
                                        .resultType == "TEMPLATE"
                                    ) {
                                      resultEntryProfile.isDDl = false;
                                      resultEntryProfile.isText = false;
                                      resultEntryProfile.isFILE = false;
                                      resultEntryProfile.isTemplate = true;
                                      resultEntryProfile.templateData =
                                        elementProfile.investigation.resultEntryConfigurationDetail.resultEntryTemplate;
                                      resultEntryProfile.type = "text";
                                    } else {
                                      resultEntryProfile.isDDl = false;
                                      resultEntryProfile.isText = false;
                                      resultEntryProfile.isFILE = false;
                                      resultEntryProfile.isTemplate = false;
                                      resultEntryProfile.type = "number";
                                    }
                                    if (elementProfile.type == "Machine") {
                                      resultEntryProfile.isMachine = true;
                                      resultEntryProfile.type = "Machine";
                                    }
                                  } else if (
                                    elementProfile.resultType == "TEXT"
                                  ) {
                                    resultEntryProfile.isDDl = false;
                                    resultEntryProfile.isText = true;
                                    resultEntryProfile.isFILE = false;
                                    resultEntryProfile.isTemplate = false;
                                    resultEntryProfile.type = "text";
                                  } else if (
                                    elementProfile.resultType == "TEXTFILE"
                                  ) {
                                    resultEntryProfile.isDDl = false;
                                    resultEntryProfile.isText = false;
                                    resultEntryProfile.isFILE = true;
                                    resultEntryProfile.isTemplate = false;
                                    resultEntryProfile.type = "text";
                                  } else if (
                                    elementProfile.resultType == "TEMPLATE"
                                  ) {
                                    resultEntryProfile.isDDl = false;
                                    resultEntryProfile.isText = false;
                                    resultEntryProfile.isFILE = false;
                                    resultEntryProfile.isTemplate = true;
                                    resultEntryProfile.templateData =
                                      elementProfile.resultEntryTemplate;
                                    resultEntryProfile.type = "text";
                                  } else {
                                    resultEntryProfile.isDDl = false;
                                    resultEntryProfile.isText = false;
                                    resultEntryProfile.isFILE = false;
                                    resultEntryProfile.isTemplate = false;
                                    resultEntryProfile.type = "number";
                                  }
                                  resultEntryProfile.srNo = elementProfile.srNo;
                                  this.data.push(resultEntryProfile);
                                }
                              }
                            );
                            // this.resolveDataCnt = this.resolveDataCnt + 1;
                            // if (this.resolveDataCnt >= this.totalInvestigation) {
                            //   resolve(this.data);
                            //   this.disable();
                            // }
                          }
                        }
                      } else {
                        /*----------- First time result entry object ------------ */
                        if (inv.investigationHierarchies.length > 0) {
                          /*------------- When investigation is profile and have investigations ------ */
                          inv.investigationHierarchies.sort(
                            (a, b) => a.sequence - b.sequence
                          );
                          var invPack = this.ServiceTypeData.find(
                            (x) => x.id === inv.investigationServiceTypeCode
                          )
                            ? this.ServiceTypeData.find(
                              (x) => x.id === inv.investigationServiceTypeCode
                            ).name
                            : "";
                          if (invPack.toLowerCase() === "package") {
                            /* when investigation is of package type ---- */
                            if (inv.investigationHierarchies.length > 0) {
                              /*------- Total profiles loop for particular package ---- */
                              inv.investigationHierarchies.forEach(
                                (elementProfile) => {
                                  if (
                                    elementProfile.investigation
                                      .investigationHierarchies.length > 0
                                  ) {
                                    /* ---- check package --> profile -> investigation ---- */
                                    elementProfile.investigation.investigationHierarchies.forEach(
                                      (elementInv) => {
                                        if (
                                          elementInv.investigation
                                            .resultEntryConfigurationDetail &&
                                          elementInv.investigation
                                            .resultEntryConfigurationDetail
                                            .resultEntryParameter.length > 0
                                        ) {
                                          elementInv.investigation.resultEntryConfigurationDetail.resultEntryParameter.forEach(
                                            (elementParam) => {
                                              var resultEntryParameter =
                                                new ResultEnryModel();
                                              resultEntryParameter.packageId =
                                                inv.id;
                                              resultEntryParameter.profileId =
                                                elementProfile.investigation.id;
                                              resultEntryParameter.profileName =
                                                elementProfile.investigation.name;
                                              resultEntryParameter.investigationId =
                                                elementInv.investigation.id;
                                              resultEntryParameter.investigationName =
                                                elementInv.investigation.name;
                                              resultEntryParameter.sampleNumber =
                                                this.item.sampleNumber;
                                              resultEntryParameter.entryRemarks =
                                                "";
                                              resultEntryParameter.certifiedRemark =
                                                "";
                                              resultEntryParameter.requisitionentryId =
                                                this.item.id;
                                              resultEntryParameter.parameterId =
                                                elementParam.investigation.id;
                                              resultEntryParameter.parameterName =
                                                elementParam.investigation.name;

                                              resultEntryParameter.requisitionentryId =
                                                this.item.id;
                                              if (
                                                elementParam.investigation
                                                  .resultEntryConfigurationDetail
                                              ) {
                                                resultEntryParameter.resultType =
                                                  elementParam.investigation.resultEntryConfigurationDetail.resultType;
                                                if (
                                                  elementParam.investigation
                                                    .resultEntryConfigurationDetail
                                                    .resultType ==
                                                  "CODEDELEMENT"
                                                ) {
                                                  this.filteredCodedDataList =
                                                    elementParam.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(
                                                      (x) =>
                                                        !this.CodedDataList.includes(
                                                          x
                                                        )
                                                    );
                                                  resultEntryParameter.filteredCodedDataList =
                                                    this.getFilteredData(
                                                      this.filteredCodedDataList
                                                    );
                                                  resultEntryParameter.isDDl =
                                                    true;
                                                  resultEntryParameter.isText =
                                                    false;
                                                  resultEntryParameter.isFILE =
                                                    false;
                                                  resultEntryParameter.isTemplate =
                                                    false;
                                                  resultEntryParameter.codedResult =
                                                    undefined;
                                                } else if (
                                                  elementParam.investigation
                                                    .resultEntryConfigurationDetail
                                                    .resultType == "TEXT"
                                                ) {
                                                  resultEntryParameter.isDDl =
                                                    false;
                                                  resultEntryParameter.isText =
                                                    true;
                                                  resultEntryParameter.isFILE =
                                                    false;
                                                  resultEntryParameter.isTemplate =
                                                    false;
                                                  resultEntryParameter.type =
                                                    "text";
                                                  resultEntryParameter.result =
                                                    "";
                                                } else if (
                                                  elementParam.investigation
                                                    .resultEntryConfigurationDetail
                                                    .resultType == "TEXTFILE"
                                                ) {
                                                  resultEntryParameter.isDDl =
                                                    false;
                                                  resultEntryParameter.isText =
                                                    false;
                                                  resultEntryParameter.isFILE =
                                                    true;
                                                  resultEntryParameter.isTemplate =
                                                    false;
                                                  resultEntryParameter.type =
                                                    "text";
                                                  resultEntryParameter.result =
                                                    "";
                                                } else if (
                                                  elementParam.investigation
                                                    .resultEntryConfigurationDetail
                                                    .resultType == "TEMPLATE"
                                                ) {
                                                  resultEntryParameter.isDDl =
                                                    false;
                                                  resultEntryParameter.isText =
                                                    false;
                                                  resultEntryParameter.isFILE =
                                                    false;
                                                  resultEntryParameter.isTemplate =
                                                    true;
                                                  resultEntryParameter.templateData =
                                                    elementParam.investigation.resultEntryConfigurationDetail.resultEntryTemplate;
                                                  resultEntryParameter.type =
                                                    "text";
                                                  resultEntryParameter.result =
                                                    "";
                                                } else {
                                                  resultEntryParameter.isDDl =
                                                    false;
                                                  resultEntryParameter.isText =
                                                    false;
                                                  resultEntryParameter.isFILE =
                                                    false;
                                                  resultEntryParameter.isTemplate =
                                                    false;
                                                  resultEntryParameter.type =
                                                    "number";
                                                }
                                              } else {
                                                resultEntryParameter.isDDl =
                                                  false;
                                                resultEntryParameter.isText =
                                                  false;
                                                resultEntryParameter.isFILE =
                                                  false;
                                                resultEntryParameter.isTemplate =
                                                  false;
                                              }
                                              if (
                                                elementParam.investigation
                                                  .investigationSpecimenSamples
                                                  .length > 0
                                              ) {
                                                if (this.SpecimenSampleData) {
                                                  resultEntryParameter.specimen =
                                                    this.specimenSample(
                                                      elementParam.investigation
                                                        .investigationSpecimenSamples
                                                    );
                                                  //var specimen = this.SpecimenSampleData.find(x => x.id === elementParam.investigation.investigationSpecimenSamples[0].sampleType);
                                                  //resultEntryParameter.specimen = specimen ? specimen.name : "";
                                                }
                                              }
                                              if (
                                                elementParam.investigation
                                                  .resultEntryConfigurationDetail
                                                  .resultType === "NUMERIC"
                                              ) {
                                                if (this.uomData.length > 0) {
                                                  resultEntryParameter.uom =
                                                    elementParam.investigation.resultEntryConfigurationDetail.uom;
                                                  var uomName =
                                                    this.uomData.find(
                                                      (x) =>
                                                        x.id ===
                                                        elementParam
                                                          .investigation
                                                          .resultEntryConfigurationDetail
                                                          .uom
                                                    );
                                                  resultEntryParameter.uomName =
                                                    uomName ? uomName.name : "";
                                                  resultEntryParameter.filteredUOMDataList =
                                                    this.VolumeUomData;
                                                } else {
                                                  resultEntryParameter.uom =
                                                    undefined;
                                                }
                                              } else {
                                                resultEntryParameter.uom =
                                                  undefined;
                                              }
                                              resultEntryParameter.srNo = srno;
                                              resultEntryParameter.entered =
                                                false;
                                              resultEntryParameter.certified =
                                                false;
                                              resultEntryParameter.repeat =
                                                false;
                                              resultEntryParameter.dbcertified =
                                                false;
                                              if (
                                                inv.derivedResults
                                                  .derivedResultList.length > 0
                                              ) {
                                                resultEntryParameter.derivedFormula =
                                                  true;
                                              }
                                              console.log("vvvPackage11");
                                              resultEntryParameter.derivedFormulaID =
                                                elementProfile.investigation.id;
                                              this.data.push(
                                                resultEntryParameter
                                              );
                                            }
                                          );
                                          // this.resolveDataCnt = this.resolveDataCnt + 1;
                                          // if (this.resolveDataCnt >= this.totalInvestigation) {
                                          //   resolve(this.data);
                                          //   this.disable();
                                          // }
                                        }
                                      }
                                    );
                                  } else {
                                    /*---- when pcakge if profile but have no direct investigations ----*/
                                    if (
                                      elementProfile.investigation
                                        .resultEntryConfigurationDetail &&
                                      elementProfile.investigation
                                        .resultEntryConfigurationDetail
                                        .resultEntryParameter.length > 0
                                    ) {
                                      /*- ---------- when package if profile but have no direct investigation but have parameters ---- */
                                      elementProfile.investigation.resultEntryConfigurationDetail.resultEntryParameter.forEach(
                                        (elementParam) => {
                                          var resultEntryParameter =
                                            new ResultEnryModel();
                                          resultEntryParameter.packageId =
                                            inv.id;
                                          resultEntryParameter.profileId =
                                            elementProfile.investigation.id;
                                          resultEntryParameter.profileName =
                                            elementProfile.investigation.name;
                                          resultEntryParameter.investigationName =
                                            elementProfile.investigation.name;
                                          resultEntryParameter.investigationId =
                                            elementProfile.investigation.id;

                                          resultEntryParameter.sampleNumber =
                                            this.item.sampleNumber;
                                          resultEntryParameter.entryRemarks =
                                            "";
                                          resultEntryParameter.certifiedRemark =
                                            "";
                                          resultEntryParameter.requisitionentryId =
                                            this.item.id;
                                          resultEntryParameter.parameterId =
                                            elementParam.investigation.id;
                                          resultEntryParameter.parameterName =
                                            elementParam.investigation.name;

                                          resultEntryParameter.requisitionentryId =
                                            this.item.id;
                                          if (
                                            elementParam.investigation
                                              .resultEntryConfigurationDetail
                                          ) {
                                            resultEntryParameter.resultType =
                                              elementParam.investigation.resultEntryConfigurationDetail.resultType;
                                            if (
                                              elementParam.investigation
                                                .resultEntryConfigurationDetail
                                                .resultType == "CODEDELEMENT"
                                            ) {
                                              this.filteredCodedDataList =
                                                elementParam.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(
                                                  (x) =>
                                                    !this.CodedDataList.includes(
                                                      x
                                                    )
                                                );
                                              resultEntryParameter.filteredCodedDataList =
                                                this.getFilteredData(
                                                  this.filteredCodedDataList
                                                );
                                              resultEntryParameter.isDDl = true;
                                              resultEntryParameter.isText =
                                                false;
                                              resultEntryParameter.isFILE =
                                                false;
                                              resultEntryParameter.isTemplate =
                                                false;
                                              resultEntryParameter.codedResult =
                                                undefined;
                                            } else if (
                                              elementParam.investigation
                                                .resultEntryConfigurationDetail
                                                .resultType == "TEXT"
                                            ) {
                                              resultEntryParameter.isDDl =
                                                false;
                                              resultEntryParameter.isText =
                                                true;
                                              resultEntryParameter.isFILE =
                                                false;
                                              resultEntryParameter.isTemplate =
                                                false;
                                              resultEntryParameter.type =
                                                "text";
                                              resultEntryParameter.result = "";
                                            } else if (
                                              elementParam.investigation
                                                .resultEntryConfigurationDetail
                                                .resultType == "TEXTFILE"
                                            ) {
                                              resultEntryParameter.isDDl =
                                                false;
                                              resultEntryParameter.isText =
                                                false;
                                              resultEntryParameter.isFILE =
                                                true;
                                              resultEntryParameter.isTemplate =
                                                false;
                                              resultEntryParameter.type =
                                                "text";
                                              resultEntryParameter.result = "";
                                            } else if (
                                              elementParam.investigation
                                                .resultEntryConfigurationDetail
                                                .resultType == "TEMPLATE"
                                            ) {
                                              resultEntryParameter.isDDl =
                                                false;
                                              resultEntryParameter.isText =
                                                false;
                                              resultEntryParameter.isFILE =
                                                false;
                                              resultEntryParameter.isTemplate =
                                                true;
                                              resultEntryParameter.templateData =
                                                elementParam.investigation.resultEntryConfigurationDetail.resultEntryTemplate;
                                              resultEntryParameter.type =
                                                "text";
                                              resultEntryParameter.result = "";
                                            } else {
                                              resultEntryParameter.isDDl =
                                                false;
                                              resultEntryParameter.isText =
                                                false;
                                              resultEntryParameter.isFILE =
                                                false;
                                              resultEntryParameter.isTemplate =
                                                false;
                                              resultEntryParameter.type =
                                                "number";
                                            }
                                          } else {
                                            resultEntryParameter.isDDl = false;
                                            resultEntryParameter.isText = false;
                                            resultEntryParameter.isFILE = false;
                                            resultEntryParameter.isTemplate =
                                              false;
                                          }
                                          if (
                                            elementParam.investigation
                                              .investigationSpecimenSamples
                                              .length > 0
                                          ) {
                                            if (this.SpecimenSampleData) {
                                              resultEntryParameter.specimen =
                                                this.specimenSample(
                                                  elementParam.investigation
                                                    .investigationSpecimenSamples
                                                );
                                              //var specimen = this.SpecimenSampleData.find(x => x.id === elementParam.investigation.investigationSpecimenSamples[0].sampleType);
                                              //resultEntryParameter.specimen = specimen ? specimen.name : "";
                                            }
                                          }
                                          if (
                                            elementParam.investigation
                                              .resultEntryConfigurationDetail
                                              .resultType === "NUMERIC"
                                          ) {
                                            if (this.uomData.length > 0) {
                                              resultEntryParameter.uom =
                                                elementParam.investigation.resultEntryConfigurationDetail.uom;
                                              var uomName = this.uomData.find(
                                                (x) =>
                                                  x.id ===
                                                  elementParam.investigation
                                                    .resultEntryConfigurationDetail
                                                    .uom
                                              );
                                              resultEntryParameter.uomName =
                                                uomName ? uomName.name : "";
                                              resultEntryParameter.filteredUOMDataList =
                                                this.VolumeUomData;
                                            } else {
                                              resultEntryParameter.uom =
                                                undefined;
                                            }
                                          } else {
                                            resultEntryParameter.uom =
                                              undefined;
                                          }
                                          resultEntryParameter.srNo = srno;
                                          resultEntryParameter.entered = false;
                                          resultEntryParameter.certified =
                                            false;
                                          resultEntryParameter.repeat = false;
                                          resultEntryParameter.dbcertified =
                                            false;
                                          if (
                                            inv.derivedResults.derivedResultList
                                              .length > 0
                                          ) {
                                            resultEntryParameter.derivedFormula =
                                              true;
                                          }
                                          console.log("vvvpackage222");
                                          resultEntryParameter.derivedFormulaID =
                                            elementParam.investigation.id;
                                          this.data.push(resultEntryParameter);
                                        }
                                      );
                                      // this.resolveDataCnt = this.resolveDataCnt + 1;
                                      // if (this.resolveDataCnt >= this.totalInvestigation) {
                                      //   resolve(this.data);
                                      //   this.disable();
                                      // }
                                    } else {
                                      /*- ---------- when package if profile but have no direct investigation but no parameters ---- */
                                      var resultEntryParameter =
                                        new ResultEnryModel();
                                      resultEntryParameter.packageId = inv.id;
                                      resultEntryParameter.profileId =
                                        elementProfile.investigation.id;
                                      resultEntryParameter.profileName =
                                        elementProfile.investigation.name;
                                      resultEntryParameter.investigationName =
                                        elementProfile.investigation.name;
                                      resultEntryParameter.investigationId =
                                        elementProfile.investigation.id;

                                      resultEntryParameter.sampleNumber =
                                        this.item.sampleNumber;
                                      resultEntryParameter.entryRemarks = "";
                                      resultEntryParameter.certifiedRemark = "";
                                      resultEntryParameter.requisitionentryId =
                                        this.item.id;
                                      resultEntryParameter.parameterId =
                                        undefined;
                                      resultEntryParameter.parameterName = "";

                                      resultEntryParameter.requisitionentryId =
                                        this.item.id;
                                      if (
                                        elementProfile.investigation
                                          .resultEntryConfigurationDetail
                                      ) {
                                        resultEntryParameter.resultEntryConfigurationDetail =
                                          elementProfile.investigation.resultEntryConfigurationDetail;
                                        resultEntryParameter.resultType =
                                          elementProfile.investigation.resultEntryConfigurationDetail.resultType;
                                        if (
                                          elementProfile.investigation
                                            .resultEntryConfigurationDetail
                                            .resultType == "CODEDELEMENT"
                                        ) {
                                          this.filteredCodedDataList =
                                            elementProfile.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(
                                              (x) =>
                                                !this.CodedDataList.includes(x)
                                            );
                                          resultEntryParameter.filteredCodedDataList =
                                            this.getFilteredData(
                                              this.filteredCodedDataList
                                            );
                                          resultEntryParameter.isDDl = true;
                                          resultEntryParameter.isText = false;
                                          resultEntryParameter.isFILE = false;
                                          resultEntryParameter.isTemplate =
                                            false;
                                          resultEntryParameter.codedResult =
                                            undefined;
                                        } else if (
                                          elementProfile.investigation
                                            .resultEntryConfigurationDetail
                                            .resultType == "TEXT"
                                        ) {
                                          resultEntryParameter.isDDl = false;
                                          resultEntryParameter.isText = true;
                                          resultEntryParameter.isFILE = false;
                                          resultEntryParameter.isTemplate =
                                            false;
                                          resultEntryParameter.type = "text";
                                          resultEntryParameter.result = "";
                                        } else if (
                                          elementProfile.investigation
                                            .resultEntryConfigurationDetail
                                            .resultType == "TEXTFILE"
                                        ) {
                                          resultEntryParameter.isDDl = false;
                                          resultEntryParameter.isText = false;
                                          resultEntryParameter.isFILE = true;
                                          resultEntryParameter.isTemplate =
                                            false;
                                          resultEntryParameter.type = "text";
                                          resultEntryParameter.result = "";
                                        } else if (
                                          elementProfile.investigation
                                            .resultEntryConfigurationDetail
                                            .resultType == "TEMPLATE"
                                        ) {
                                          resultEntryParameter.isDDl = false;
                                          resultEntryParameter.isText = false;
                                          resultEntryParameter.isFILE = false;
                                          resultEntryParameter.isTemplate =
                                            true;
                                          resultEntryParameter.templateData =
                                            elementProfile.investigation.resultEntryConfigurationDetail.resultEntryTemplate;
                                          resultEntryParameter.type = "text";
                                          resultEntryParameter.result = "";
                                        } else {
                                          resultEntryParameter.isDDl = false;
                                          resultEntryParameter.isText = false;
                                          resultEntryParameter.isFILE = false;
                                          resultEntryParameter.isTemplate =
                                            false;
                                          resultEntryParameter.type = "number";
                                        }
                                      } else {
                                        resultEntryParameter.isDDl = false;
                                        resultEntryParameter.isText = false;
                                        resultEntryParameter.isFILE = false;
                                        resultEntryParameter.isTemplate = false;
                                      }
                                      if (
                                        elementProfile.investigation
                                          .investigationSpecimenSamples.length >
                                        0
                                      ) {
                                        if (this.SpecimenSampleData) {
                                          resultEntryParameter.specimen =
                                            this.specimenSample(
                                              elementProfile.investigation
                                                .investigationSpecimenSamples
                                            );
                                          //var specimen = this.SpecimenSampleData.find(x => x.id === elementProfile.investigation.investigationSpecimenSamples[0].sampleType);
                                          //resultEntryParameter.specimen = specimen ? specimen.name : "";
                                        }
                                      }
                                      if (
                                        elementProfile.investigation
                                          .resultEntryConfigurationDetail
                                          .resultType === "NUMERIC"
                                      ) {
                                        if (this.uomData.length > 0) {
                                          resultEntryParameter.uom =
                                            elementProfile.investigation.resultEntryConfigurationDetail.uom;
                                          var uomName = this.uomData.find(
                                            (x) =>
                                              x.id ===
                                              elementProfile.investigation
                                                .resultEntryConfigurationDetail
                                                .uom
                                          );
                                          resultEntryParameter.uomName = uomName
                                            ? uomName.name
                                            : "";
                                          resultEntryParameter.filteredUOMDataList =
                                            this.VolumeUomData;
                                        } else {
                                          resultEntryParameter.uom = undefined;
                                        }
                                      } else {
                                        resultEntryParameter.uom = undefined;
                                      }
                                      resultEntryParameter.srNo = srno;
                                      resultEntryParameter.entered = false;
                                      resultEntryParameter.certified = false;
                                      resultEntryParameter.repeat = false;
                                      resultEntryParameter.dbcertified = false;
                                      if (
                                        inv.derivedResults.derivedResultList
                                          .length > 0
                                      ) {
                                        resultEntryParameter.derivedFormula =
                                          true;
                                      }
                                      resultEntryParameter.derivedFormulaID =
                                        elementProfile.investigation.id;
                                      console.log("8888");
                                      this.data.push(resultEntryParameter);
                                    }
                                  }
                                }
                              );
                              // this.resolveDataCnt = this.resolveDataCnt + 1;
                              // if (this.resolveDataCnt >= this.totalInvestigation) {
                              //   resolve(this.data);
                              //   this.disable();
                              // }
                            }
                          } else {
                            /*-------- When investigation is not package but can be profile or direct ----- */
                            var ids: any;
                            var childInvestigationsIds =
                              inv.investigationHierarchies.map(
                                (k) => k.childInvestigation
                              );

                            inv.investigationHierarchies.forEach(
                              (elementProfile) => {
                                if (
                                  elementProfile.investigation
                                    .resultEntryConfigurationDetail
                                    .resultEntryParameter.length > 0
                                ) {
                                  /*---------- when investigation is profile  --- */
                                  elementProfile.investigation.resultEntryConfigurationDetail.resultEntryParameter.sort(
                                    (a, b) => a.seqNo - b.seqNo
                                  );
                                  var parameterNameIds =
                                    elementProfile.investigation.resultEntryConfigurationDetail.resultEntryParameter.map(
                                      (k) => k.parameterName
                                    );

                                  elementProfile.investigation.resultEntryConfigurationDetail.resultEntryParameter.forEach(
                                    (parameterElement) => {
                                      var resultEntryParameter =
                                        new ResultEnryModel();
                                      resultEntryParameter.sampleNumber =
                                        this.item.sampleNumber;
                                      resultEntryParameter.profileId = inv.id;
                                      resultEntryParameter.profileName =
                                        this.investigationList.find(
                                          (x) => x.id === inv.id
                                        ).name;
                                      resultEntryParameter.investigationName =
                                        elementProfile.investigation.displayName; // this.childInvestigationData.find(x => x.id === elementProfile.childInvestigation).name;
                                      resultEntryParameter.investigationId =
                                        elementProfile.childInvestigation;
                                      resultEntryParameter.entryRemarks = "";
                                      resultEntryParameter.certifiedRemark = "";
                                      resultEntryParameter.requisitionentryId =
                                        this.item.id;
                                      resultEntryParameter.parameterId =
                                        parameterElement.parameterName;
                                      resultEntryParameter.parameterName =
                                        parameterElement.investigation.displayName; // this.InvestigationData.find(x => x.id === parameterElement.parameterName).name;

                                      console.log("vvv3");
                                      if (
                                        parameterElement.investigation
                                          .resultEntryConfigurationDetail
                                      ) {
                                        resultEntryParameter.resultType =
                                          parameterElement.investigation.resultEntryConfigurationDetail.resultType;
                                        if (
                                          parameterElement.investigation
                                            .resultEntryConfigurationDetail
                                            .resultType == "CODEDELEMENT"
                                        ) {
                                          this.filteredCodedDataList =
                                            parameterElement.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(
                                              (x) =>
                                                !this.CodedDataList.includes(x)
                                            );
                                          resultEntryParameter.filteredCodedDataList =
                                            this.getFilteredData(
                                              this.filteredCodedDataList
                                            );
                                          resultEntryParameter.isDDl = true;
                                          resultEntryParameter.isText = false;
                                          resultEntryParameter.isFILE = false;
                                          resultEntryParameter.isTemplate =
                                            false;
                                          resultEntryParameter.codedResult =
                                            undefined;
                                        } else if (
                                          parameterElement.investigation
                                            .resultEntryConfigurationDetail
                                            .resultType == "TEXT"
                                        ) {
                                          resultEntryParameter.isDDl = false;
                                          resultEntryParameter.isText = true;
                                          resultEntryParameter.isFILE = false;
                                          resultEntryParameter.isTemplate =
                                            false;
                                          resultEntryParameter.type = "text";
                                          resultEntryParameter.result = "";
                                        } else if (
                                          parameterElement.investigation
                                            .resultEntryConfigurationDetail
                                            .resultType == "TEXTFILE"
                                        ) {
                                          resultEntryParameter.isDDl = false;
                                          resultEntryParameter.isText = false;
                                          resultEntryParameter.isFILE = true;
                                          resultEntryParameter.isTemplate =
                                            false;
                                          resultEntryParameter.type = "text";
                                          resultEntryParameter.result = "";
                                        } else if (
                                          parameterElement.investigation
                                            .resultEntryConfigurationDetail
                                            .resultType == "TEMPLATE"
                                        ) {
                                          resultEntryParameter.isDDl = false;
                                          resultEntryParameter.isText = false;
                                          resultEntryParameter.isFILE = false;
                                          resultEntryParameter.isTemplate =
                                            true;
                                          resultEntryParameter.templateData =
                                            parameterElement.investigation.resultEntryConfigurationDetail.resultEntryTemplate;
                                          resultEntryParameter.type = "text";
                                          resultEntryParameter.result = "";
                                        } else {
                                          resultEntryParameter.isDDl = false;
                                          resultEntryParameter.isText = false;
                                          resultEntryParameter.isFILE = false;
                                          resultEntryParameter.isTemplate =
                                            false;
                                          resultEntryParameter.type = "number";
                                        }
                                      } else {
                                        resultEntryParameter.isDDl = false;
                                        resultEntryParameter.isText = false;
                                        resultEntryParameter.isFILE = false;
                                        resultEntryParameter.isTemplate = false;
                                      }
                                      if (
                                        parameterElement.investigation
                                          .investigationSpecimenSamples.length >
                                        0
                                      ) {
                                        if (this.SpecimenSampleData) {
                                          resultEntryParameter.specimen =
                                            this.specimenSample(
                                              parameterElement.investigation
                                                .investigationSpecimenSamples
                                            );
                                          //var specimen = this.SpecimenSampleData.find(x => x.id === parameterElement.investigation.investigationSpecimenSamples[0].sampleType);
                                          //resultEntryParameter.specimen = specimen ? specimen.name : "";
                                        }
                                      }
                                      if (
                                        parameterElement.investigation
                                          .resultEntryConfigurationDetail
                                          .resultType === "NUMERIC"
                                      ) {
                                        if (this.uomData.length > 0) {
                                          resultEntryParameter.uom =
                                            parameterElement.investigation.resultEntryConfigurationDetail.uom;
                                          var uomName = this.uomData.find(
                                            (x) =>
                                              x.id ===
                                              parameterElement.investigation
                                                .resultEntryConfigurationDetail
                                                .uom
                                          );
                                          resultEntryParameter.uomName = uomName
                                            ? uomName.name
                                            : "";
                                          resultEntryParameter.filteredUOMDataList =
                                            this.VolumeUomData;
                                        } else {
                                          resultEntryParameter.uom = undefined;
                                        }
                                      } else {
                                        resultEntryParameter.uom = undefined;
                                      }
                                      resultEntryParameter.srNo = srno;
                                      resultEntryParameter.entered = false;
                                      resultEntryParameter.certified = false;
                                      resultEntryParameter.repeat = false;
                                      resultEntryParameter.dbcertified = false;
                                      if (
                                        inv.derivedResults.derivedResultList
                                          .length > 0
                                      ) {
                                        resultEntryParameter.derivedFormula =
                                          true;
                                      }
                                      resultEntryParameter.derivedFormulaID =
                                        parameterElement.investigation.id;
                                      console.log("7777");
                                      this.data.push(resultEntryParameter);
                                    }
                                  );
                                  // this.resolveDataCnt = this.resolveDataCnt + 1;
                                  // if (this.resolveDataCnt >= this.totalInvestigation) {
                                  //   resolve(this.data);
                                  //   this.disable();
                                  // }
                                } else {
                                  /* when investigation is direct ----- */
                                  var resultEntryParameter =
                                    new ResultEnryModel();
                                  resultEntryParameter.sampleNumber =
                                    this.item.sampleNumber;
                                  resultEntryParameter.profileId = inv.id;
                                  resultEntryParameter.profileName =
                                    this.investigationList.find(
                                      (x) => x.id === inv.id
                                    ).name;
                                  resultEntryParameter.investigationName =
                                    elementProfile.investigation.displayName; //  this.InvestigationData.find(x => x.id === elementProfile.investigation.id).name;
                                  resultEntryParameter.investigationId =
                                    elementProfile.investigation.id;
                                  resultEntryParameter.entryRemarks = "";
                                  resultEntryParameter.certifiedRemark = "";
                                  resultEntryParameter.requisitionentryId =
                                    this.item.id;
                                  resultEntryParameter.parameterId = undefined;
                                  resultEntryParameter.parameterName = "";

                                  resultEntryParameter.requisitionentryId =
                                    this.item.id;
                                  if (
                                    elementProfile.investigation
                                      .resultEntryConfigurationDetail
                                  ) {
                                    resultEntryParameter.resultEntryConfigurationDetail =
                                      elementProfile.investigation.resultEntryConfigurationDetail;
                                    resultEntryParameter.resultType =
                                      elementProfile.investigation.resultEntryConfigurationDetail.resultType;
                                    if (
                                      elementProfile.investigation
                                        .resultEntryConfigurationDetail
                                        .resultType == "CODEDELEMENT"
                                    ) {
                                      this.filteredCodedDataList =
                                        elementProfile.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(
                                          (x) => !this.CodedDataList.includes(x)
                                        );
                                      resultEntryParameter.filteredCodedDataList =
                                        this.getFilteredData(
                                          this.filteredCodedDataList
                                        );
                                      resultEntryParameter.isDDl = true;
                                      resultEntryParameter.isText = false;
                                      resultEntryParameter.isFILE = false;
                                      resultEntryParameter.isTemplate = false;
                                      resultEntryParameter.codedResult =
                                        undefined;
                                    } else if (
                                      elementProfile.investigation
                                        .resultEntryConfigurationDetail
                                        .resultType == "TEXT"
                                    ) {
                                      resultEntryParameter.isDDl = false;
                                      resultEntryParameter.isText = true;
                                      resultEntryParameter.isFILE = false;
                                      resultEntryParameter.isTemplate = false;
                                      resultEntryParameter.type = "text";
                                      resultEntryParameter.result = "";
                                    } else if (
                                      elementProfile.investigation
                                        .resultEntryConfigurationDetail
                                        .resultType == "TEXTFILE"
                                    ) {
                                      resultEntryParameter.isDDl = false;
                                      resultEntryParameter.isText = false;
                                      resultEntryParameter.isFILE = true;
                                      resultEntryParameter.isTemplate = false;
                                      resultEntryParameter.type = "text";
                                      resultEntryParameter.result = "";
                                    } else if (
                                      elementProfile.investigation
                                        .resultEntryConfigurationDetail
                                        .resultType == "TEMPLATE"
                                    ) {
                                      resultEntryParameter.isDDl = false;
                                      resultEntryParameter.isText = false;
                                      resultEntryParameter.isFILE = false;
                                      resultEntryParameter.isTemplate = true;
                                      resultEntryParameter.templateData =
                                        elementProfile.investigation.resultEntryConfigurationDetail.resultEntryTemplate;
                                      resultEntryParameter.type = "text";
                                      resultEntryParameter.result = "";
                                    } else {
                                      resultEntryParameter.isDDl = false;
                                      resultEntryParameter.isText = false;
                                      resultEntryParameter.isFILE = false;
                                      resultEntryParameter.isTemplate = false;
                                      resultEntryParameter.type = "number";
                                      // resultEntry.result = '0';
                                    }
                                  } else {
                                    resultEntryParameter.isDDl = false;
                                    resultEntryParameter.isText = false;
                                    resultEntryParameter.isFILE = false;
                                    resultEntryParameter.isTemplate = false;
                                  }
                                  if (
                                    elementProfile.investigation
                                      .investigationSpecimenSamples.length > 0
                                  ) {
                                    if (this.SpecimenSampleData) {
                                      resultEntryParameter.specimen =
                                        this.specimenSample(
                                          elementProfile.investigation
                                            .investigationSpecimenSamples
                                        );
                                      //var specimen = this.SpecimenSampleData.find(x => x.id === elementProfile.investigation.investigationSpecimenSamples[0].sampleType);
                                      //resultEntryParameter.specimen = specimen ? specimen.name : "";
                                    }
                                  }
                                  if (
                                    elementProfile.investigation
                                      .resultEntryConfigurationDetail
                                      .resultType === "NUMERIC"
                                  ) {
                                    if (this.uomData.length > 0) {
                                      resultEntryParameter.uom =
                                        elementProfile.investigation.resultEntryConfigurationDetail.uom;
                                      var uomName = this.uomData.find(
                                        (x) =>
                                          x.id ===
                                          elementProfile.investigation
                                            .resultEntryConfigurationDetail.uom
                                      );
                                      resultEntryParameter.uomName = uomName
                                        ? uomName.name
                                        : "";
                                      resultEntryParameter.filteredUOMDataList =
                                        this.VolumeUomData;
                                    } else {
                                      resultEntryParameter.uom = undefined;
                                    }
                                  } else {
                                    resultEntryParameter.uom = undefined;
                                  }
                                  resultEntryParameter.srNo = srno;
                                  resultEntryParameter.entered = false;
                                  resultEntryParameter.certified = false;
                                  resultEntryParameter.repeat = false;
                                  resultEntryParameter.dbcertified = false;
                                  if (
                                    elementProfile.investigation.derivedResults
                                      .derivedResultList.length > 0
                                  ) {
                                    resultEntryParameter.derivedFormula = true;
                                  }
                                  resultEntryParameter.derivedFormulaID =
                                    elementProfile.investigation.id;
                                  console.log("vvv44");
                                  this.data.push(resultEntryParameter);
                                }
                              }
                            );
                            // this.resolveDataCnt = this.resolveDataCnt + 1;
                            // if (this.resolveDataCnt >= this.totalInvestigation) {
                            //   resolve(this.data);
                            //   this.disable();
                            // }
                          }
                        } else {
                          /* When investigation is direct investigation ------ */
                          if (
                            inv.resultEntryConfigurationDetail &&
                            inv.resultEntryConfigurationDetail
                              .resultEntryParameter.length > 0
                          ) {
                            /*--------- when investigation is direct and has parameters ---- */
                            if (
                              inv.resultEntryConfigurationDetail
                                .resultEntryParameter.length > 0
                            ) {
                              inv.resultEntryConfigurationDetail.resultEntryParameter.sort(
                                (a, b) => a.seqNo - b.seqNo
                              );
                              var parameterNameIds =
                                inv.resultEntryConfigurationDetail.resultEntryParameter.map(
                                  (k) => k.parameterName
                                );

                              inv.resultEntryConfigurationDetail.resultEntryParameter.forEach(
                                (parameterElement) => {
                                  var resultEntryParameter =
                                    new ResultEnryModel();
                                  resultEntryParameter.sampleNumber =
                                    this.item.dtlSampleNumber;
                                  resultEntryParameter.packageId = undefined;
                                  resultEntryParameter.profileId =
                                    this.item.requisitionorderEntryDtl.find(
                                      (x) => inv.id == x.investigationId
                                    )?.profileId != null
                                      ? this.item.requisitionorderEntryDtl.find(
                                        (x) => inv.id == x.investigationId
                                      )?.profileId
                                      : undefined;
                                  resultEntryParameter.profileName =
                                    resultEntryParameter.profileId !=
                                      "00000000-0000-0000-0000-000000000000"
                                      ? this.profileData?.length > 0
                                        ? this.profileData.find(
                                          (x) =>
                                            x.id ==
                                            resultEntryParameter.profileId
                                        )?.name
                                        : ""
                                      : "";
                                  resultEntryParameter.investigationName =
                                    inv.displayName;
                                  resultEntryParameter.investigationId = inv.id;
                                  resultEntryParameter.entryRemarks = "";
                                  resultEntryParameter.certifiedRemark = "";
                                  resultEntryParameter.requisitionentryId =
                                    this.item.id;
                                  resultEntryParameter.parameterId =
                                    parameterElement.parameterName;
                                  resultEntryParameter.parameterName =
                                    parameterElement.investigation.displayName; // this.InvestigationData.find(x => x.id === parameterElement.parameterName).name;

                                  resultEntryParameter.requisitionentryId =
                                    this.item.id;
                                  if (inv.resultEntryConfigurationDetail) {
                                    resultEntryParameter.resultType =
                                      parameterElement.investigation.resultEntryConfigurationDetail.resultType;
                                    if (
                                      resultEntryParameter.resultType ==
                                      "CODEDELEMENT"
                                    ) {
                                      this.filteredCodedDataList =
                                        parameterElement.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(
                                          (x) => !this.CodedDataList.includes(x)
                                        );
                                      resultEntryParameter.filteredCodedDataList =
                                        this.getFilteredData(
                                          this.filteredCodedDataList
                                        );
                                      resultEntryParameter.isDDl = true;
                                      resultEntryParameter.isText = false;
                                      resultEntryParameter.isFILE = false;
                                      resultEntryParameter.isTemplate = false;
                                      resultEntryParameter.codedResult =
                                        undefined;
                                    } else if (
                                      resultEntryParameter.resultType == "TEXT"
                                    ) {
                                      resultEntryParameter.isDDl = false;
                                      resultEntryParameter.isText = true;
                                      resultEntryParameter.isFILE = false;
                                      resultEntryParameter.isTemplate = false;
                                      resultEntryParameter.type = "text";
                                      resultEntryParameter.result = "";
                                    } else if (
                                      resultEntryParameter.resultType ==
                                      "TEXTFILE"
                                    ) {
                                      resultEntryParameter.isDDl = false;
                                      resultEntryParameter.isText = false;
                                      resultEntryParameter.isFILE = true;
                                      resultEntryParameter.isTemplate = false;
                                      resultEntryParameter.type = "text";
                                      resultEntryParameter.result = "";
                                    } else if (
                                      resultEntryParameter.resultType ==
                                      "TEMPLATE"
                                    ) {
                                      resultEntryParameter.isDDl = false;
                                      resultEntryParameter.isText = false;
                                      resultEntryParameter.isFILE = false;
                                      resultEntryParameter.isTemplate = true;
                                      resultEntryParameter.templateData =
                                        parameterElement.investigation.resultEntryConfigurationDetail.resultEntryTemplate;

                                      resultEntryParameter.type = "text";
                                      resultEntryParameter.result = "";
                                    } else {
                                      resultEntryParameter.isDDl = false;
                                      resultEntryParameter.isText = false;
                                      resultEntryParameter.isFILE = false;
                                      resultEntryParameter.isTemplate = false;
                                      resultEntryParameter.type = "number";
                                      // resultEntry.result = '0';
                                    }
                                  } else {
                                    resultEntryParameter.isDDl = false;
                                    resultEntryParameter.isText = false;
                                    resultEntryParameter.isFILE = false;
                                    resultEntryParameter.isTemplate = false;
                                  }
                                  if (
                                    parameterElement.investigation
                                      .investigationSpecimenSamples.length > 0
                                  ) {
                                    if (this.SpecimenSampleData) {
                                      resultEntryParameter.specimen =
                                        this.specimenSample(
                                          parameterElement.investigation
                                            .investigationSpecimenSamples
                                        );
                                      //var specimen = this.SpecimenSampleData.find(x => x.id === parameterElement.investigation.investigationSpecimenSamples[0].sampleType);
                                      //resultEntryParameter.specimen = specimen ? specimen.name : "";
                                    }
                                  }
                                  if (
                                    parameterElement.investigation
                                      .resultEntryConfigurationDetail
                                      .resultType === "NUMERIC"
                                  ) {
                                    if (this.uomData.length > 0) {
                                      resultEntryParameter.uom =
                                        parameterElement.investigation.resultEntryConfigurationDetail.uom;
                                      var uomName = this.uomData.find(
                                        (x) =>
                                          x.id ===
                                          parameterElement.investigation
                                            .resultEntryConfigurationDetail.uom
                                      );
                                      resultEntryParameter.uomName = uomName
                                        ? uomName.name
                                        : "";
                                      resultEntryParameter.filteredUOMDataList =
                                        this.VolumeUomData;
                                    } else {
                                      resultEntryParameter.uom = undefined;
                                    }
                                    // if (parameterElement.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange.length > 0) {
                                    //   resultEntryParameter.uom = parameterElement.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange[0].ageFromUom;
                                    //   var uomName = this.uomData.find(x => x.id === parameterElement.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange[0].ageFromUom);
                                    //   resultEntryParameter.uomName = uomName ? uomName.name : "";
                                    // }
                                    // else {
                                    //   if (parameterElement.investigation.resultEntryConfigurationDetail.resultType === "NUMERIC") {
                                    //     resultEntryParameter.uom = parameterElement.investigation.resultEntryConfigurationDetail.uom;
                                    //     var uomName = this.uomData.find(x => x.id === parameterElement.investigation.resultEntryConfigurationDetail.uom);
                                    //     resultEntryParameter.uomName = uomName ? uomName.name : "";
                                    //   }
                                    //   else {
                                    //     resultEntryParameter.uom = undefined;
                                    //   }
                                    // }
                                  }
                                  // }
                                  else {
                                    resultEntryParameter.uom = undefined;
                                  }
                                  resultEntryParameter.srNo = srno;
                                  resultEntryParameter.entered = false;
                                  resultEntryParameter.certified = false;
                                  resultEntryParameter.repeat = false;
                                  resultEntryParameter.dbcertified = false;
                                  if (
                                    parameterElement.investigation
                                      .derivedResults.derivedResultList.length >
                                    0
                                  ) {
                                    resultEntryParameter.derivedFormula = true;
                                  }
                                  resultEntryParameter.derivedFormulaID =
                                    parameterElement.investigation.id;
                                  console.log("666");
                                  this.data.push(resultEntryParameter);
                                }
                              );
                              // this.resolveDataCnt = this.resolveDataCnt + 1;
                              // if (this.resolveDataCnt >= this.totalInvestigation) {
                              //   resolve(this.data);
                              //   this.disable();
                              // }
                            }
                          } else {
                            /*--------- when investigation is direct and no parameters ---- */
                            var resultEntryParameter = new ResultEnryModel();
                            resultEntryParameter.sampleNumber =
                              this.item.dtlSampleNumber;
                            resultEntryParameter.profileId = undefined;
                            resultEntryParameter.packageId = undefined;
                            resultEntryParameter.profileName = "";
                            resultEntryParameter.investigationName =
                              inv.displayName;
                            resultEntryParameter.investigationId = inv.id;
                            resultEntryParameter.entryRemarks = "";
                            resultEntryParameter.certifiedRemark = "";
                            resultEntryParameter.requisitionentryId =
                              this.item.id;
                            resultEntryParameter.parameterId = undefined;
                            resultEntryParameter.parameterName = "";

                            resultEntryParameter.requisitionentryId =
                              this.item.id;
                            if (inv.investigationSpecimenSamples.length > 0) {
                              if (this.SpecimenSampleData) {
                                resultEntryParameter.specimen =
                                  this.specimenSample(
                                    inv.investigationSpecimenSamples
                                  );
                                //var specimen = this.SpecimenSampleData.find(x => x.id === inv.investigationSpecimenSamples[0].sampleType);
                                //resultEntryParameter.specimen = specimen ? specimen.name : "";
                              }
                            }
                            if (
                              inv.resultEntryConfigurationDetail.resultType ===
                              "NUMERIC"
                            ) {
                              if (this.uomData.length > 0) {
                                resultEntryParameter.uom =
                                  inv.resultEntryConfigurationDetail.uom;
                                var uomName = this.uomData.find(
                                  (x) =>
                                    x.id ===
                                    inv.resultEntryConfigurationDetail.uom
                                );
                                resultEntryParameter.uomName = uomName
                                  ? uomName.name
                                  : "";
                                resultEntryParameter.filteredUOMDataList =
                                  this.VolumeUomData;
                              } else {
                                resultEntryParameter.uom = undefined;
                              }
                              // if (inv.resultEntryConfigurationDetail.resultEntryReferenceRange.length > 0) {
                              //   resultEntryParameter.uom = inv.resultEntryConfigurationDetail.resultEntryReferenceRange[0].ageFromUom;
                              //   var uomName = this.uomData.find(x => x.id === inv.resultEntryConfigurationDetail.resultEntryReferenceRange[0].ageFromUom);
                              //   resultEntryParameter.uomName = uomName ? uomName.name : "";
                              // }
                              // else {
                              //   if (inv.resultEntryConfigurationDetail.resultType === "NUMERIC") {
                              //     resultEntryParameter.uom = inv.resultEntryConfigurationDetail.uom;
                              //     var uomName = this.uomData.find(x => x.id === inv.resultEntryConfigurationDetail.uom);
                              //     resultEntryParameter.uomName = uomName ? uomName.name : "";
                              //   }
                              //   else {
                              //     resultEntryParameter.uom = undefined;
                              //   }
                              // }
                            }
                            // }
                            else {
                              resultEntryParameter.uom = undefined;
                            }
                            if (inv.resultEntryConfigurationDetail) {
                              resultEntryParameter.resultType =
                                inv.resultEntryConfigurationDetail.resultType;
                              if (
                                inv.resultEntryConfigurationDetail.resultType ==
                                "CODEDELEMENT"
                              ) {
                                resultEntryParameter.isDDl = true;
                                resultEntryParameter.isText = false;
                                resultEntryParameter.isFILE = false;
                                resultEntryParameter.isTemplate = false;
                                resultEntryParameter.codedResult = undefined;
                                this.filteredCodedDataList =
                                  inv.resultEntryConfigurationDetail.resultEntryCodedElement.filter(
                                    (x) => !this.CodedDataList.includes(x)
                                  );
                                resultEntryParameter.filteredCodedDataList =
                                  this.getFilteredData(
                                    this.filteredCodedDataList
                                  );
                              } else if (
                                inv.resultEntryConfigurationDetail.resultType ==
                                "TEXT"
                              ) {
                                resultEntryParameter.isDDl = false;
                                resultEntryParameter.isText = true;
                                resultEntryParameter.isFILE = false;
                                resultEntryParameter.isTemplate = false;
                                resultEntryParameter.type = "text";
                                resultEntryParameter.result = "";
                              } else if (
                                inv.resultEntryConfigurationDetail.resultType ==
                                "TEXTFILE"
                              ) {
                                resultEntryParameter.isDDl = false;
                                resultEntryParameter.isText = false;
                                resultEntryParameter.isFILE = true;
                                resultEntryParameter.isTemplate = false;
                                resultEntryParameter.type = "text";
                                resultEntryParameter.result = "";
                              } else if (
                                inv.resultEntryConfigurationDetail.resultType ==
                                "TEMPLATE"
                              ) {
                                resultEntryParameter.isDDl = false;
                                resultEntryParameter.isText = false;
                                resultEntryParameter.isFILE = false;
                                resultEntryParameter.isTemplate = true;
                                resultEntryParameter.templateData =
                                  inv.resultEntryConfigurationDetail.resultEntryTemplate;
                                resultEntryParameter.type = "text";
                                resultEntryParameter.result = "";
                              } else {
                                resultEntryParameter.isDDl = false;
                                resultEntryParameter.isText = false;
                                resultEntryParameter.isFILE = false;
                                resultEntryParameter.isTemplate = false;
                                resultEntryParameter.type = "number";
                              }
                            } else {
                              resultEntryParameter.isDDl = false;
                              resultEntryParameter.isText = false;
                              resultEntryParameter.isFILE = false;
                              resultEntryParameter.isTemplate = false;
                            }
                            resultEntryParameter.srNo = srno;
                            resultEntryParameter.entered = false;
                            resultEntryParameter.certified = false;
                            resultEntryParameter.repeat = false;
                            resultEntryParameter.dbcertified = false;
                            if (
                              inv.derivedResults.derivedResultList.length > 0
                            ) {
                              resultEntryParameter.derivedFormula = true;
                            }
                            resultEntryParameter.derivedFormulaID = inv.id;
                            console.log("5555");
                            console.log(resultEntryParameter);
                            this.data.push(resultEntryParameter);
                            // this.resolveDataCnt = this.resolveDataCnt + 1;
                            // if (this.resolveDataCnt >= this.totalInvestigation) {
                            //   resolve(this.data);
                            //   this.disable();
                            // }
                          }
                        }
                      }
                    }
                  }
                );
                if (this.data.length > 0) {
                  this.data.forEach((element, index) => {
                    element.srNo = index + 1;
                    element.investigationName = element.investigationName;
                    var parameterName = element.parameterName;
                    this.parameterData.push(parameterName);

                    let group = new FormGroup({});
                    group.addControl("cer" + index, new FormControl(""));
                    this.certifiedArray.push(group);
                    element.certifiedIndex = index;
                  });
                }

                if (this.filtervalue === "NOTENTERED") {
                  this.data = [...this.data.filter((f) => f.entered === false)];
                }
                // this.resolveDataCnt = this.resolveDataCnt + 1;
                // if (this.resolveDataCnt >= this.totalInvestigation) {
                //   resolve(this.data);
                //   this.disable();
                // }
                resolve(this.data);
                this.disable();
              })
              .catch((reason) => {
                reject(reason);
              });
          }
        })
    );
    this.InvestigationTable.refresh();
  }

  getUom(id: string) {
    return this.VolumeUomData.find((x) => x.id === id).displayName;
  }

  private BindMasterData(
    investigationIds: string[],
    requisitionEntryId: string
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      Promise.all<any[]>([
        this.sharedservice.getAllInvestigationListDistinct(investigationIds),
        this.sharedservice.getInvestigationResultList(
          investigationIds,
          requisitionEntryId
        ),
        this.sharedservice.getPreparationTimeUOMList(
          "uomTypeId eq 'LABORATORYUOM'",
          ""
        ),
        this.specimenService.fetchOdata("", ""),
        this.sharedservice.getInvestigationTypeList(
          "InvestigationResultType eq 'CODEDELEMENT'",
          ""
        ),
        this.sharedservice.getServiceTypeList("", ""),
        this.sharedservice.getSpecialityList("", ""),
        this.sharedservice.getInvestigationTypeList(
          "InvestigationResultType eq 'TEMPLATE'",
          "*"
        ),
        this.sharedservice.getDurationUOMList(
          "uomTypeId eq 'LABORATORYUOM'",
          ""
        ),
      ])
        .then((response: any) => {
          // Assign API responses
          this.investigationList = response[0];
          this.investigationResultList = response[1];
          this.uomData = response[2].value;
          this.SpecimenSampleData = response[3].value;

          console.log("investigationResultList:", this.investigationResultList);

          // Extract certifiedBy and assign to selectedSmsEmployeeNames
          if (this.investigationResultList?.length) {
            const firstWithCertifiedBy = this.investigationResultList.find(
              (x) => x.certifiedBy
            );
            if (firstWithCertifiedBy) {
              this.selectedSmsEmployeeNames = firstWithCertifiedBy.certifiedBy;
            }
            const firstWithtechnicianName = this.investigationResultList.find(
              (x) => x.technicianId
            );
            if (firstWithtechnicianName) {
              this.selectedTechnicianName =
                firstWithtechnicianName.technicianId;
            }
          }

          // Process coded data
          response[4].value.forEach((element) => {
            element.displayName = element.name;
          });
          this.CodedDataList = response[4].value;

          this.ServiceTypeData = response[5].value;
          this.specialityData = response[6].value;

          // Map specialty names to investigation list
          if (
            this.investigationList.length > 0 &&
            this.specialityData.length > 0
          ) {
            this.investigationList.forEach((element) => {
              const spec = this.specialityData.find(
                (x) => x.id === element.specialtyCode
              );
              if (spec) {
                element.specialtyName = spec.displayName;
              }
            });

            // Sort by specialty name
            this.investigationList.sort((a, b) =>
              a.specialtyName > b.specialtyName ? 1 : -1
            );

            // Assign parentSeqNo
            this.investigationList.forEach((element, index) => {
              const inv = this.investigationResultList.find(
                (x) => x.investigationId === element.id
              );
              if (inv) {
                inv.parentSeqNo = index;
              }
            });
          }

          // Process template data
          response[7].value.forEach((element) => {
            element.displayName = element.name;
          });
          this.allTemplateData = response[7].value;

          response[8].value.forEach((element) => {
            element.displayName = element.name;
          });
          this.VolumeUomData = response[8].value;

          resolve();
        })
        .catch((err) => {
          console.error("Error in BindMasterData:", err);
          reject(err);
        });
    });
  }

  CallBackPatientInfo(event) {
    this.item = event;
  }

  CallBackGetCrNo(event: any) { }

  public onVisitNumberchange(event) { }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  disabledCertificate(row) {
    const control =
      this.formGroup.controls["certifiedRemark"]["controls"][
      row.certifiedIndex
      ]["controls"]["cer" + row.certifiedIndex];
    if (row?.resultType === "DISPLAY") {
      control.disable();
    } else {
      control.enable();
    }
  }

  save(event) {
    if (this.resultEntrys.basestring64) {
      this.data.forEach((ele) => {
        (ele.basestring64 = this.resultEntrys.basestring64),
          (ele.fileNameSec = this.resultEntrys.fileNameSec),
          (ele.base64display = this.resultEntrys.base64display),
          (ele.fileType = this.resultEntrys.fileType),
          (ele.fileSize = this.resultEntrys.fileSize),
          (ele.uploadFileName = this.resultEntrys.uploadFileName);
      });
    }

    const button =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    button.setAttribute("disabled", true);

    this.formGroup.markAllAsTouched();
    if (this.formGroup.invalid) {
      button.removeAttribute("disabled");
      return;
    }

    this.data.forEach((element) => {
      element.sampleNo = element.sampleNumber;
      if (element.result) {
        element.entered = true;
      }

      element.certifiedRemark =
        this.formGroup.controls["certifiedRemark"]["controls"][
        element.certifiedIndex
        ]["controls"]["cer" + element.certifiedIndex]["value"];

      /* if(element.certifiedBy == '00000000-0000-0000-0000-000000000000' && this.isCertified && element.result) {
        element.certifiedBy = this.commonmethod.getTokenValue("employeeId");
        element.certifiedBy = this.selectedSmsEmployeeNames;
        console.log("this.selectedSmsEmployeeNames", this.selectedSmsEmployeeNames);

      } */

      element.technicianId = this.selectedTechnicianName;
      element.certifiedBy = this.selectedSmsEmployeeNames;
      element.resultRemark = this.item.resultRemark;
      element.reqDate = new Date();
      if (this.isResultCertification) {
        if (!this.oldData.find((x) => x.result === element.result)) {
          element.certified = false;
          element.rectify = true;
        }
      }
    });

    var res = this.data.filter((x) => x.result != "");
    var isAnyTestInRepeat = this.data.filter((x) => x.repeat == true);
    if (res.length > 0 || isAnyTestInRepeat.length > 0) {
      if (this.isEdit) {
        this.requisitionsEntryService
          .updateResultEntry(this.data, this.item.id)
          .then(
            () => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.UpdateMsg")
              );
              /* ---- As per the talk with sumit need to comment this part this section will be enabled when pdf will be working ----*/
              if (this.isCertified == true) {
                Swal.fire({
                  title: 'Loading...',
                  allowOutsideClick: false,
                  showCancelButton: false,
                  showConfirmButton: false,
                  willOpen: () => {
                    Swal.showLoading();
                  },
                });
                this.generatePDF(this.item)
                  .then(() => {
                    Swal.close();
                    console.log("PDF generated successfully");
                    this.onBackClick();
                    //this.onBackClick();
                  })
                  .catch((error) => {
                    Swal.close();
                    console.error("PDF generation failed:", error);
                    //this.onBackClick()
                  });
              } else {
                this.onBackClick();
              }
            },
            (rejected: RejectedResponse) => {
              button.removeAttribute("disabled");
              this.formValidationService.BindServerErrors(
                this.formGroup,
                rejected
              );
            }
          );
      } else {
        this.requisitionsEntryService.createResultEntry(this.data).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            // (button as HTMLElement).removeAttribute('disabled');
            // this.onBackClick();
            /* ---- As per the talk with sumit need to comment this part this section will be enabled when pdf will be working ----*/
            if (this.isCertified == true) {
              Swal.fire({
                title: 'Loading...',
                allowOutsideClick: false,
                showCancelButton: false,
                showConfirmButton: false,
                willOpen: () => {
                  Swal.showLoading();
                },
              });
              this.generatePDF(this.item)
                .then(() => {
                  Swal.close();
                  console.log("PDF generated successfully");
                  this.onBackClick();
                  //this.onBackClick();
                })
                .catch((error) => {
                  Swal.close();
                  console.error("PDF generation failed:", error);
                  //this.onBackClick()
                });
            } else this.onBackClick();
          },
          (rejected: RejectedResponse) => {
            button.removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected
            );
          }
        );
      }
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("PointOfSale.ResultEntryMsg")
      );
      return;
    }
  }

  onRowEdit(event) {
    if (event.target.value) event.entered = true;
    else event.entered = false;
    if (this.isResultCertification) {
      event.certified = false;
    } else {
      event.certified = true;
    }
  }

  onResultKeyDown(event, row) {
    if (event.key === "Enter") {
      event.preventDefault();
      if (event.shiftKey) {
        this.moveToPreviousResultField(row);
      } else {
        this.moveToNextResultField(row);
      }
      return;
    }

    // Keep existing number validation logic
    let value = event.target.value;
    if (this.specialKeys.indexOf(event.key) !== -1) {
      return;
    }
    let current: string = value;
    const position = event.target.selectionStart;
    const next: string = [
      current.slice(0, position),
      event.key == "Decimal" ? "." : event.key,
      current.slice(position),
    ].join("");
    if (row.resultType == "NUMERIC") {
      if (next && !next.match(this.regex)) {
        if (event.key == "Shift") {
        } else {
          event.preventDefault();
        }
      }
    }
  }

  moveToNextResultField(currentRow) {
    const currentIndex = this.data.findIndex((row) => row === currentRow);
    if (currentIndex !== -1 && currentIndex < this.data.length - 1) {
      const allInputs = document.querySelectorAll('input[name="row_result"]');
      const nextInput = allInputs[currentIndex + 1] as HTMLInputElement;
      if (nextInput && !nextInput.disabled) {
        setTimeout(() => nextInput.focus(), 0);
      }
    }
  }

  moveToPreviousResultField(currentRow) {
    const currentIndex = this.data.findIndex((row) => row === currentRow);
    if (currentIndex > 0) {
      const allInputs = document.querySelectorAll('input[name="row_result"]');
      const previousInput = allInputs[currentIndex - 1] as HTMLInputElement;
      if (previousInput && !previousInput.disabled) {
        setTimeout(() => previousInput.focus(), 0);
      }
    }
  }

  disablecheckbox(event, row) {
    if (row.repeat == true) {
      row.repeatDisable = true;
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyboardShortcut(event: KeyboardEvent) {
    if (event.ctrlKey && (event.key === 's' || event.key === 'S')) {
      event.preventDefault();
      this.save(event);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && (event.key === 'x' || event.key === 'X')) {
      event.preventDefault();
      this.onBackClick();
    }
  }

  onBackClick() {
    ////this.onCloseModel.emit(true);
    //this.router.navigate(["laboratory/dashboard"]);
    let labConfig = this.commonmethod.getTokenValue("LabConf");
    if (labConfig && labConfig == "BASIC") {
      this.router.navigate(["laboratory/labrequisitions"]);
    } else {
      this.router.navigate(["laboratory/dashboard"]);
    }
  }

  filterClick(value) {
    this.filtervalue = value;
    this.InvestigationTable.refresh();
  }

  returnFunction() {
    return false;
  }

  allCertified() {
    this.IsAllCertified = !this.IsAllCertified;
    this.data.forEach((f) => {
      if (f.result && f.dbcertified == false) {
        f.certified = this.IsAllCertified;
      }
    });
  }

  allRetest(event) {
    this.IsAllRepeat = !this.IsAllRepeat;
    if (event.target.checked) {
      this.data.forEach((f) => {
        if (f.result && f.dbcertified == false) {
          f.repeat = this.IsAllRepeat;
          f.oldresult = f.result;
          f.result = "";
          f.certified = false;
          f.entered = false;
          f.entryCertifiedRequired = true;
          this.formGroup.controls["certifiedRemark"]["controls"][
            f.certifiedIndex
          ]["controls"]["cer" + f.certifiedIndex].setValidators([
            Validators.required,
          ]);
        }
      });
    } else {
      this.data.forEach((f) => {
        console.log(f.oldresult);
        if (f.oldresult) {
          f.entered = true;
        } else {
          f.entered = false;
        }
        f.repeat = false;
        f.result = f.oldresult;
        f.oldresult = "";
        f.entryCertifiedRequired = false;
        this.formGroup.controls["certifiedRemark"]["controls"][
          f.certifiedIndex
        ]["controls"]["cer" + f.certifiedIndex].setValidators(null);
      });
    }
  }

  certifiedClick(event, row) {
    if (this.isCertified && row.result) {
      row.certified = true;
    }
    if (!(event.target as HTMLInputElement).checked) {
      row.certified = false;
    }
    if (this.isResultCertification && row.result) {
      row.certified = false;
    }
  }
  repeatClick(event, row) {
    if ((event.target as HTMLInputElement).checked) {
      row.entered = false;
      if (row.certified) {
        row.certified = false;
      }
      row.oldresult = row.result;
      row.result = "";
      row.repeat = true;
      row.entryCertifiedRequired = true;
      this.formGroup.controls["certifiedRemark"]["controls"][
        row.certifiedIndex
      ]["controls"]["cer" + row.certifiedIndex].setValidators([
        Validators.required,
      ]);
    } else {
      row.result = row.oldresult;
      if (row.result != "") {
        row.entered = true;
      } else {
        row.entered = false;
      }
      row.oldresult = "";
      row.repeat = false;
      row.entryCertifiedRequired = false;
      this.formGroup.controls["certifiedRemark"]["controls"][
        row.certifiedIndex
      ]["controls"]["cer" + row.certifiedIndex].setValidators(null);
    }
    /*if(row.result && !row.certified) {
      row.repeat = true;;
    }*/
    if (this.isResultCertification && row.result) {
      row.repeat = false;
    }
  }

  getFilteredData(filteredCodedDataList) {
    filteredCodedDataList.forEach((filterData) => {
      filterData.displayName = this.CodedDataList.find(
        (x) => x.id === filterData.codedElement
      )?.displayName;
    });
    return filteredCodedDataList;
  }

  Modalpopup(row: ResultEnryModel) {
    if (this.modalContent) {
      this.resultEntry = row.resultEntryConfigurationDetail;
      if (row.parameterName) {
        this.selectedInvTitle = row.parameterName;
      } else {
        this.selectedInvTitle = row.investigationName;
      }
      if (
        this.resultEntry &&
        this.resultEntry.resultEntryReferenceRange &&
        this.resultEntry.resultEntryReferenceRange.length > 0
      ) {
        this.resultEntry.resultEntryReferenceRange.forEach((element) => {
          const found = this.uomData.find((x) => x.id === element.unit);
          if (found) {
            element.unitName = found.displayName;
          }
        });
      }
      this.modalReference = this.common.OpenNgbModal(
        this.modalContent,
        false,
        true,
        null,
        "sm lab-result-intery-modal",
        "modal-fullscreen"
      );
      this.modalReference.result.then(
        () => { },
        (resolve) => { }
      );
      if (this.previousrange) {
        this.getInvestigaionByPatientId(
          row.investigationId,
          this.item.patientId,
          row.investigationName,
          row.parameterId
        );
      }
    }
  }

  specimenSample(obj) {
    var specimenName = "";
    if (obj.length > 0) {
      obj.forEach((sample) => {
        if (this.SpecimenSampleData && this.SpecimenSampleData.length > 0) {
          var specimen = this.SpecimenSampleData.find(
            (x) => x.id === sample.sampleType
          );
          this.specimenSempleName = specimen ? specimen.displayName : "";
          specimenName += this.specimenSempleName + ", ";
        }
      });
      specimenName = specimenName.trim().slice(0, -1);
    }
    return specimenName;
  }

  OnModalContentClose() {
    this.modalReference.close();
    this.tableComponent.refresh();
  }
  generatePDF(row): Promise<void> {
    return new Promise((resolve, reject) => {
      this.contentdata = undefined;
      var date = this.datePipe.transform(
        new Date(),
        this.common.datepipeFormat
      );
      var disDate = date.toString().replace("/", "");
      var displayDate = disDate.toString().replace("/", "");
      this.printInvestigation.doctor = row.doctorName;
      this.printInvestigation
        .headerData(row.facilityId, row.patientId, row.id)
        .then((headerData) => {
          this.printInvestigation
            .footerData()
            .then((footerData) => {
              this.printInvestigation
                .printData(row)
                .then((htmlresponse) => {
                  this.htmlHeaderData = htmlresponse[0];
                  this.contentdata = htmlresponse[1];
                  this.htmlstylestring =
                    "<head><link rel='stylesheet' href='" +
                    this.hostUrl +
                    "'/styles.css'><style>@page :first{margin-top:-7.5%}body{margin:0}.top_hd{font-family:   sans-serif;color:#333;font-size:14px;font-weight:700}.sub_top_hd{font-family:   sans-serif;color:#333;font-size:11px}.sub_hd{font-family:   sans-serif;color:#333;font-size:14px;font-weight:700}.sub_hd_HF{font-family:   sans-serif;color:#333;font-size:13px;font-weight:700;line-height:normal}.main_tx{font-family:   sans-serif;color:#333;font-size:13px}.main_tx_HF{font-family:sans-serif;color:#333;font-size:13px;font-weight:200}.main_tx_1{font-family:sans-serif;color:#333;font-size:13px}.top_hd{font-family:Arial,Helvetica,sans-serif;color:#333;font-size:19px;font-weight:700}.sub_hd{font-family:Arial,Helvetica,sans-serif;color:#333;font-size:13px;font-weight:700}.main_tx{font-family:Arial,Helvetica,sans-serif;color:#333;font-size:14px}.main_tx_1{font-family:Arial,Helvetica,sans-serif;color:#333;font-size:11px}table.grid,table.grid td{border-collapse:collapse;border-top-width:1px;border-bottom-width:1px;border-top-style:solid;border-bottom-style:solid;border-top-color:#363636;border-bottom-color:#363636}table.grid_data,table.grid_data td{border:1px solid #e3e3e3;border-collapse:collapse}table.grid_title,table.grid_title td{border-collapse:collapse;border-top-width:1px;border-bottom-width:1px;border-top-style:dotted;border-bottom-style:dotted;border-top-color:#414141;border-bottom-color:#414141;background-color:#efefef}table.grid_no,table.grid_no td{border:0 solid #e3e3e3;border-collapse:collapse}.top_hd1{font-family:Arial,Helvetica,sans-serif;color:#333;font-size:20px;font-weight:700}.top_hd1{font-family:   sans-serif;color:#333;font-size:14px;font-weight:700}.header_logo,.header_logo img{width:97%;margin:0 auto;border:0 solid!important}.bb-1{border-bottom:solid #ccc 1px!important}.customers{border:solid 1px #363636;padding:2px}.customers-p{padding:2px}.border-bottom{padding-bottom:2px;border-bottom:dotted 1px #363636!important}.border-not{padding-top:2px;padding-bottom:2px;border-bottom:solid 1px #363636!important}label{margin-bottom:0!important}.title_rep{font-size:25px;font-weight:700}.titlecase{display:inline-block;text-transform:lowercase}.titlecase:first-letter{text-transform:uppercase}table strong {font-size: 17px !important;}table td {font-size: 17px !important;}</style></head>";
                  this.htmltopdfstring =
                    this.htmlstylestring +
                    "<body>" +
                    this.contentdata +
                    "</body>";
                  this.htmltopdfstring = this.htmltopdfstring.replace(
                    /\x3C!--.*?-->/gs,
                    ""
                  );
                  this.htmltopdfstring = this.htmltopdfstring.replace(
                    "<img ",
                    '<img style="height: 100px;"'
                  );
                  this.htmltopdfstring = this.htmltopdfstring.replace(
                    "max-width: 950px; ",
                    ""
                  );
                  this.fileNameOfPdf =
                    row.visitNumberId + "-" + row.name + "-" + displayDate;
                  this.ToUserMail = row.emailId;
                  this.headerstring = this.printInvestigation.facilityAddress;
                  var token, decoded;
                  token = localStorage.getItem("access_token");
                  decoded = jwt_decode(token);
                  this.printBy = decoded.idp;
                  this.currentdate = this.datePipe.transform(
                    new Date(),
                    this.commonmethod.dateTimepipeFormat
                  );
                  this.footerstring = footerData; ////this.printBy + "," + this.currentdate;
                  if (this.isCertified == true) {
                    this.requisitionsEntryService
                      .pdfGenerate(
                        this.contentdata,
                        row.id,
                        this.htmlHeaderData,
                        this.footerstring,
                        this.pageCss
                      )
                      .then((data) => {
                        var filename = data;
                        var filedata = new sendDetails();
                        filedata.base64Result = filename;
                        filedata.requitsitionid = row.id;
                        ////this.send(filedata);
                        resolve();
                      })
                      .catch((error) => {
                        console.error("PDF generation failed:", error);
                        reject();
                      });
                  }
                })
                .catch((error) => {
                  console.error("PDF generation failed:", error);
                  reject();
                });
            })
            .catch((error) => {
              console.error("PDF generation failed:", error);
              reject();
            });
        })
        .catch((error) => {
          console.error("PDF generation failed:", error);
          reject();
        });
    });
  }

  getInvestigaionByPatientId(
    investigationId,
    patienid,
    investigationName,
    parameterId
  ) {
    if (parameterId == undefined)
      parameterId = "00000000-0000-0000-0000-000000000000";

    this.requisitionsEntryService
      .getInvestigaionByPatientId(investigationId, patienid, parameterId)
      .then((response: any) => {
        if (response) {
          this.previousResultData = [];
          this.bindUOM().then(() => {
            response.forEach((element) => {
              var previous = new previousResult();
              previous.invsetigationName = investigationName;
              previous.date = this.datePipe.transform(
                element.createdAt,
                this.common.datepipeFormat
              );
              var uom = this.uomData.find((x) => x.id == element.uom);
              if (uom) {
                previous.uom = uom.displayName;
              }
              if (
                element.resultType == "CODEDELEMENT" &&
                element.result != null &&
                element.result.length > 0
              ) {
                previous.result = this.CodedDataList.find(
                  (x) => x.id === element.result
                ).displayName;
              } else if (
                element.resultType == "TEXT" ||
                element.resultType == "NUMERIC"
              ) {
                previous.result = element.result ? element.result : "";
              }
              this.previousResultData.push(previous);
            });
          });
        }
      });
  }
  bindUOM(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any[]>([
        this.sharedservice.getPreparationTimeUOMList(
          "uomTypeId eq 'LABORATORYUOM'",
          ""
        ),
      ]).then(function (response: any) {
        current.uomData = response[0].value;
        resolve();
      });
    });
  }

  openTextFile(result, row) {
    this.freeTextData = result;
    this.alldata = row;
    this.investigationPopUp = row.investigationName;
    this.modalReference = this.common.OpenNgbModal(
      this.textFilemodalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }
  saveTextFile(event) {
    this.alldata.result = this.freeTextData;
    this.modalReference.close("modalsection");
  }

  openTemplateText(result, row) {
    this.templateTextData = result;
    this.alldata = row;
    this.investigationPopUp = row.investigationName;

    row.templateData.forEach((element) => {
      element.id = element.templateId;
      const tempname = this.allTemplateData.find(
        (x) => x.id === element.templateId
      );
      if (tempname) {
        element.displayName = tempname.name;
        element.name = tempname.name;
      }
    });
    this.templateDropDown = row.templateData;

    this.modalReference = this.common.OpenNgbModal(
      this.templatemodalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }
  saveTemplateText(event) {
    this.alldata.result = this.templateTextData;
    this.modalReference.close("modalsection");
  }
  onTemplateChnage(event) {
    const tempname = this.allTemplateData.find((x) => x.id === event);
    if (tempname) {
      this.templateTextData = tempname.template;
    }
  }

  OnBackClick() {
    this.modalReference.close("modalsection");
  }

  send(row: any): Promise<any> {
    return new Promise((resolve, reject) => {
      this.requisitionsEntryService
        .sendResultEntry(row)
        .then((respone: any) => {
          console.log("send masaage");
          resolve(respone);
        });
    });
  }

  public picked(event) {
    let fileList: FileList = event.target.files;
    if (fileList.length > 0) {
      const file: File = fileList[0];
      this.handleInputChange(file);
    }
  }

  handleInputChange(files) {
    var file = files;
    var reader = new FileReader();
    const fileLabel = document.getElementById("fileLabel");
    if (fileLabel) {
      fileLabel.innerText = file.name;
    }
    const fileSizeMB = file.size / (1024 * 1024); // Convert bytes to MB
    if (fileSizeMB > this.maxFileSizeMB) {
      this.isFileUploaded = false;
      this.errorMessage = `File size exceeds 15MB limit. Selected file size: ${fileSizeMB.toFixed(
        2
      )} MB`;
      alert(this.errorMessage); // Show alert (you can use a toast message instead)
      return; // Stop further execution
    }

    this.errorMessage = "";

    reader.onloadstart = () => {
      this.isFileUploaded = false; // Mark as not uploaded when reading starts
      this.formValidationService.showSuccessToast(
        "Wait!! File is Uplaoding..."
      );
    };

    reader.onloadend = this._handleReaderLoaded.bind(this);
    reader.onload = (_event) => {
      this.resultEntrys.base64display = reader.result;
      this.formValidationService.showSuccessToast(
        "File Uplaoded Successfully!!"
      );
      this.isFileUploaded = true;
    };

    reader.onerror = () => {
      this.isFileUploaded = false; // Prevent save if an error occurs
    };
    this.resultEntrys.fileNameSec = files.name;
    this.resultEntrys.uploadFileName = files.name;
    this.resultEntrys.fileSize = Math.round(files.size / 1024);
    reader.readAsDataURL(file);
  }

  _handleReaderLoaded(e) {
    let reader = e.target;
    var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    this.resultEntrys.basestring64 = base64result;
    this.resultEntrys.fileType = this.getViewerType(
      this.resultEntrys.base64display
    );
  }

  getViewerType(base64: string): string {
    if (base64.startsWith("data:application/pdf")) {
      return "pdf";
    } else if (base64.startsWith("data:text/plain")) {
      return "text";
    } else if (
      base64.startsWith(
        "data:application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      )
    ) {
      return "docx";
    } else if (base64.startsWith("data:application/msword")) {
      return "doc";
    } else if (
      base64.startsWith("data:image/.jpg") ||
      base64.startsWith("data:image/.jpeg") ||
      base64.startsWith("data:image/.png")
    ) {
      return "image";
    } else {
      return "google"; // Default viewer type
    }
  }
}

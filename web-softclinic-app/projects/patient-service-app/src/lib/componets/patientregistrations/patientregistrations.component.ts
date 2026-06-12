import {
  AfterViewInit,
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
  HostListener,
} from "@angular/core";
import {
  SCTableComponent,
  DataSource,
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  CsvExportService,
  Filter,
  CommonMethod,
  ResourceTranslationService,
  MaskDateInputComponent,
  FormValidationService,
  MatSelectComponent,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { PatregiModel } from "../../models/patregi-model";
import { Subject } from "rxjs";
import { DatePipe } from "@angular/common";
import { PatienttypeService } from "../../services/patienttype-service";
import { SharedService } from "../../services/shared.service";
import { PatientregistrationService } from "../../services/patientregistration-service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { PatientregistrationModel } from "../../models/patientregistration-model";
import moment from "moment";
import { NgxPrinterService } from "ngx-printer";
import jsbarcodeModule from "jsbarcode";
const JsBarcode = (jsbarcodeModule as any).default ?? jsbarcodeModule;
import { FormControl, FormGroup } from "@angular/forms";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "psa-patientregistrations",
  templateUrl: "./patientregistrations.component.html",
  styleUrls: ["./patientregistrations.component.scss"],
})
export class PatientregistrationsComponent implements OnInit, AfterViewInit {
  @ViewChild("listTable", { static: true })
  private tableComponent!: TableComponent;

  @Input()
  tableListName: string = "Patient-list";
  @ViewChild("dateControlstartDate", { static: false })
  dateControlstartDate!: MaskDateInputComponent;
  @ViewChild("dateControlendDate", { static: false })
  dateControlendDate!: MaskDateInputComponent;
  @ViewChild("modalContent", { static: true }) modalContent!: TemplateRef<any>;
  @ViewChild("barcodeModalContent", { static: true })
  barcodeModalContent!: TemplateRef<any>;
  @Input() IsModal!: boolean;
  @Input() showColumnList: string[] = [];
  patientData: any = [];
  patientIdentificationData: any = [];
  patientRegistrationData: any;
  referralsData: any;
  datasource = new MatTableDataSource<PatregiModel>([]);
  selectedId: string = "";
  public filterData!: (value: string) => Promise<CommonDropdownModel[]>;
  public filterUrl!: string;
  patientType: CommonDropdownModel[] = [];
  registrationType: CommonDropdownModel[] = [];
  ganderdata: CommonDropdownModel[] = [];
  public types: CommonDropdownModel[] = [];
  public locationdata: CommonDropdownModel[] = [];
  cityData: CommonDropdownModel[] = [];
  fromdate: string = "";
  todate: string = "";
  dob: string = "";
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedTypeId: string = "";
  selectedFnameId: string = "";
  selectedRegTypeId: string = "";
  selectGender: string = "";
  selectCityId: string = "";
  selectContact: string = "";
  patientIdentificationNo: string = "";
  regtypeVisible: boolean = true;
  patientTypeVisible: boolean = true;
  checkSattlementsPermission: boolean = false;
  nameVisible: boolean = true;
  regdateVisible: boolean = true;
  genderVisible: boolean = true;
  @Input() resetPatientComponent: Subject<boolean> = new Subject<boolean>();
  edit: string = "";
  item!: PatientregistrationModel;
  modalReference!: NgbModalRef;
  routeid: string = "";
  @Input() IsPatientModal: boolean;
  fileNameOfPdf: string;
  pdfSrc: any;
  protected isApiInProgress: boolean = false;
  facilityData: any;
  showSearchButton: boolean = true;
  showClearButton: boolean = false;
  isTableLoading: boolean = false;
  statedata: any;
  stateIds: any[];
  countrydata: any;
  countryIds: any[];

  patientListformGroup = new FormGroup({
    fromdate: new FormControl(),
    todate: new FormControl(),
    facilityId: new FormControl(),
    birthDate: new FormControl(),
  });

  constructor(
    private patientRegistrationService: PatientregistrationService,
    private patienttypeService: PatienttypeService,
    private router: Router,
    public datepipe: DatePipe,
    private sharedService: SharedService,
    private csvexportservice: CsvExportService,
    public common: CommonMethod,
    public translationService: ResourceTranslationService,
    private printerService: NgxPrinterService,
    private formValidationService: FormValidationService,
  ) { }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && (event.key === 'S' || event.key === 's')) {
      event.preventDefault();
      if (this.isSearchDataValid()) {
        this.searchPatient();
      }
    }
    if (event.altKey && event.shiftKey && (event.key === 'C' || event.key === 'c')) {
      event.preventDefault();
      if (this.hasFiltersApplied()) {
        this.clearFilter();
      }
    }
    if (event.altKey && event.shiftKey && (event.key === 'A' || event.key === 'a')) {
      event.preventDefault();
      this.create();
    }
    if (event.altKey && event.shiftKey && (event.key === 'E' || event.key === 'e')) {
      event.preventDefault();
      this.ExportCSV(event);
    }
  }

  async ngOnInit() {
    if (!this.routeid) {
      this.item = new PatientregistrationModel();
    }

    let userId = this.common.getTokenValue("UserId");
    await this.common.getFacilityUserRole(userId).then((response: any) => {
      this.facilityData = response;
    });

    this.sharedService.getSystemSetting(userId).then((response) => {
      if (response?.facilityId != null && response.facilityId !== "") {
        this.item.facilityIdForFilter = response.facilityId;
        this.patientListformGroup.controls["facilityId"].setValue(
          response.facilityId,
          { emitEvent: false },
        );
      }
    });

    this.resetPatientComponent.subscribe((response) => {
      if (response) {
        this.prepareDataSource();
      }
    });
    if (this.IsModal) {
      this.regtypeVisible = false;
      this.patientTypeVisible = false;
      this.nameVisible = true;
      this.regdateVisible = false;
      this.genderVisible = false;
    }
  }

  ngAfterViewInit() {
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.isTableLoading = true;
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (!filter.orderBy) {
            filter.orderBy = "registrationDate desc";
          }
          this.ProcessDataMapping(filter)
            .then((response: any) => {
              Swal.close();
              this.isTableLoading = false;
              resolve(response);
            })
            .catch((error) => {
              this.isTableLoading = false;
              reject(error);
            });
        }),
    );
    this.tableComponent.refresh();
  }

  onFacilitySelection(event) {
    this.item.facilityIdForFilter = event;
    this.tableComponent.refresh();
  }

  ExportCSV(event: any) {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body,
      );
    });
  }
  importData() {
    console.log("Import functionality");
  }
  protected ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isApiInProgress) {
        SwalLoaderUtility.hideLoader();
        reject("API already in progress");
        return;
      }
      this.isApiInProgress = true;
      // Show loader
      SwalLoaderUtility.showLoader(
        "Loading patient data...",
        "Please wait while we fetch the records",
      );

      this.sharedService.getReferralss("", "").then((response) => {
        this.referralsData = response.value;
      });

      const selectedId = this.selectedCodeId
        ? this.selectedCodeId
        : this.selectedNameId
          ? this.selectedNameId
          : this.selectedFnameId
            ? this.selectedFnameId
            : this.patientIdentificationNo
              ? this.patientIdentificationNo
              : this.selectContact;
      this.patientRegistrationService
        .getPatientregistrationsFacilityWIse(
          filter,
          selectedId,
          this.selectedTypeId,
          this.selectedRegTypeId,
          this.selectGender,
          this.selectCityId,
          this.fromdate,
          this.todate,
          this.item.facilityIdForFilter,
          this.IsModal,
          "",
          this.dob,
        )

        .then((response: any) => {
          this.isApiInProgress = false;
          this.stateIds = response.body.map((item) => item.stateId);
          this.countryIds = response.body.map((item) => item.countryId);
          this.BindMasterData()
            .then(() => {
              response.body.forEach((element: any) => {
                if (element.registrationDate) {
                  const regDate = new Date(element.registrationDate);
                  element.registrationDate = this.datepipe.transform(
                    regDate,
                    this.common.dateTimepipeFormat,
                  );
                }
                const patientType = this.patientType.find(
                  (x) => x.id === element.patienttypeId,
                );
                if (patientType) {
                  element.patientType = patientType.displayName;
                }
                const registrationType = this.registrationType.find(
                  (y) => y.id === element.registrationtypeId,
                );
                if (registrationType) {
                  element.registrationtype = registrationType.displayName;
                }
                const gandar = this.ganderdata.find(
                  (y) => y.id === element.gender,
                );
                if (gandar) {
                  element.gender = this.common.CalculateAgeGender(
                    element.dob,
                    gandar.displayName,
                  );
                }

                if (element.dob) {
                  const dobDate = new Date(element.dob);
                  element.dob = this.datepipe.transform(
                    dobDate,
                    this.common.datepipeFormat,
                  );
                }

                const city = this.cityData.find((y) => y.id === element.cityId);
                if (city) {
                  element.cityName = city.displayName;
                }
                const state = this.statedata.find(
                  (y) => y.id === element.stateId,
                );
                if (state) {
                  element.state = state.displayName;
                }
                const country = this.statedata.find(
                  (y) => y.id === element.stateId,
                );
                if (country) {
                  element.country = country.displayName;
                }
                if (element.middleName)
                  element.displayName =
                    element.firstName +
                    " " +
                    element.middleName +
                    " " +
                    element.lastName;

                if (
                  element.patientReferralDetails?.referredBy &&
                  element.patientReferralDetails?.referredBy !=
                  "00000000-0000-0000-0000-000000000000" &&
                  this.referralsData
                ) {
                  const referralData = this.referralsData?.find(
                    (x) => x.id === element.patientReferralDetails?.referredBy,
                  );
                  if (referralData) {
                    element.referedBy = referralData?.name;
                  } else {
                    element.referedBy = "";
                  }
                } else {
                  element.referedBy = "";
                }
              });
              SwalLoaderUtility.hideLoader();
              resolve(response);
            })
            .catch((reason) => {
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
              reject(reason);
            });
        })
        .catch((reason) => {
          this.isApiInProgress = false;
          SwalLoaderUtility.hideLoader();
          reject(reason);
        });
    });
  }

  selectChangehospital(id, isUserPreference) {
    /*  this.item.facilityId = id;
     this.item.hospital = id; */
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    // if(event.columnName === "patienttype") {
    //   if (selectedColumn) this.selectedCodeId = selectedColumn.id;
    //   else this.selectedCodeId = "";
    // }
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "patientType") {
      if (selectedColumn) this.selectedTypeId = selectedColumn.id;
      else this.selectedTypeId = "";
    }
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedFnameId = selectedColumn.id;
      else this.selectedFnameId = "";
    }
    if (event.columnName === "registrationType") {
      if (selectedColumn) this.selectedRegTypeId = selectedColumn.id;
      else this.selectedRegTypeId = "";
    }
    if (event.columnName === "gender") {
      if (selectedColumn) this.selectGender = selectedColumn.id;
      else this.selectGender = "";
    }
    if (event.columnName === "cityName") {
      if (selectedColumn) this.selectCityId = selectedColumn.id;
      else this.selectCityId = "";
    }
    if (event.columnName === "contactNo") {
      if (selectedColumn) this.selectContact = selectedColumn.id;
      else this.selectContact = "";
    }
    if (event.columnName === "patientIdentificationNo") {
      if (selectedColumn) this.patientIdentificationNo = selectedColumn.id;
      else this.patientIdentificationNo = "";
    }
    this.tableComponent.refresh();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.patientType ||
        current.patientType.length == 0 ||
        !current.registrationType ||
        current.registrationType.length == 0 ||
        !current.ganderdata ||
        current.ganderdata.length == 0 ||
        !current.cityData ||
        current.cityData.length == 0 ||
        !current.statedata ||
        current.statedata.length == 0 ||
        !current.countrydata ||
        current.countrydata.length == 0
      ) {
        Promise.all([
          this.patienttypeService.fetchOdata("", ""),
          this.patientRegistrationService.fetchOdata("", ""),
          this.patientRegistrationService.fetch_Enum("Gender"),
          this.sharedService.getstatetvisecityList("", ""),
          this.sharedService.getStateList("", ""),
          this.sharedService.getCountyList("", ""),
        ])
          .then(function (response: any) {
            current.patientType = response[0].value;
            current.registrationType = response[1].value;
            current.ganderdata = response[2];
            current.cityData = response[3].value;
            current.statedata = response[4].value;
            current.countrydata = response[5].value;
            resolve();
          })
          .catch((err) => reject(err));
      } else {
        resolve();
      }
    });
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "PatientRegistration.CrNumber",
      name: "code",
      orderBy: "crNumber",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.PatientName",
      name: "displayName",
      orderBy: "displayName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "PatientRegistration.AgeGender",
      name: "gender",
      orderBy: "gender",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "PatientRegistration.ContactNo",
      name: "contactNo",
      orderBy: "contactNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.EmailId",
      name: "emailId",
      orderBy: "emailId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.HouseNumber",
      name: "houseNumber",
      orderBy: "houseNumber",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Street",
      name: "street",
      orderBy: "street",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "City.PinCode",
      name: "pincode",
      orderBy: "pincode",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.City",
      name: "cityName",
      orderBy: "city",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "SubMenu.State",
      name: "state",
      orderBy: "state",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "SubMenu.Country",
      name: "country",
      orderBy: "country",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Village",
      name: "village",
      orderBy: "village",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "PatientRegistration.RegistrationType",
      name: "registrationtype",
      orderBy: "registrationtypeId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientRegistration.PatientType",
      name: "patientType",
      orderBy: "patienttypeId",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "PatientRegistration.RegistrationDate",
      name: "registrationDate",
      orderBy: "registrationDate",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "statusString",
      orderBy: "status",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Common.Edit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "print",
      title: "Common.PrintSticker",
      click: (row: any) => {
        this.printSticker(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "print",
      title: "Common.PrintStickerSmall",
      click: (row: any) => {
        this.printSmallSticker(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "visibility",
      title: "Common.ViewSoapNote",
      click: (row: any) => {
        var tokenPermission = this.common.getTokenValue("Permission");
        if (tokenPermission) {
          var permission = JSON.parse(tokenPermission);
          var getfilterPermistion = permission.find(
            (x) => x.Name == "AP" || x.Name == "CPOE",
          );
          if (getfilterPermistion) {
            var count = parseInt(getfilterPermistion.permission);
            if (this.common.getRights(count, 4)) {
              this.checkSattlementsPermission = true;
            } else {
              this.checkSattlementsPermission = false;
            }
          }
        }
        if (this.checkSattlementsPermission == true) {
          this.sharedService.getByPatientId(row.id).then((soapNote) => {
            var data = soapNote;
            if (data === null || data === undefined) {
              this.formValidationService.showFailerToast(
                this.translationService.translate("Common.SoapNoteData"),
              );
            } else {
              const type = soapNote.visitTypeId;
              var isSummury = false;
              var value = "PATIENT";
              this.router.navigate([
                "/cpoe/patient-soap-notes",
                data.appointmentId,
                row.id,
                row.code,
                soapNote.visitNumberId,
                isSummury,
                soapNote.doctorId,
                type,
                value,
              ]);
            }
          });
        } else {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Common.BillNotAllowed"),
          );
        }
        return;
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  checkColumnVisibility(columnName: string): boolean {
    if (!this.IsModal) {
      return true;
    }

    if (this.showColumnList.indexOf(columnName) !== -1) return true;
    else return false;
  }

  redirectToEdit(row: PatregiModel) {
    this.routeid = row.id;
    this.Modalpopup();
  }

  printSticker(row: PatregiModel) {
    this.patientRegistrationService
      .getPatientSticker(row.id)
      .then((response) => {
        this.fileNameOfPdf = "PatientSticker-" + response.uhid;
        this.pdfSrc = "data:text/html;base64," + response.base64String;
      });
  }

  printSmallSticker(row: PatregiModel) {
    if (row) {
      this.patientData = row;

      this.patientRegistrationService
        .getPatientregistration(row.id)
        .then((res) => {
          this.patientRegistrationData = res.patregi;
          this.patientIdentificationData =
            res.patientPersonalIdentificationDetails.filter((x) => x.srNo == 1);

          if (this.patientIdentificationData.length > 0) {
            this.sharedService
              .getIdentificationType("", "")
              .then((res: any) => {
                const found = res.value.find(
                  (x) =>
                    x.id ==
                    this.patientIdentificationData[0].identificationTypeId,
                );
                if (found) {
                  this.patientIdentificationData[0].identificationTypeName =
                    found.displayName;
                }
              });
          }
        })

        .then(() => {
          this.modalReference = this.common.OpenNgbModal(
            this.barcodeModalContent,
            false,
            false,
            null,
            "sm",
            "modal-fullscreen appointment-custom",
          );
          this.showBarcode(row.code);
          this.modalReference.result.then(
            () => { },
            (resolve) => { },
          );
        });
    }
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "startDate") {
      this.fromdate = datevalue._d.toDateString();
      if (this.fromdate == null || this.fromdate == undefined) {
        this.fromdate = "";
      }
    }
    if (fieldName === "endDate") {
      this.todate = datevalue._d.toDateString();
      if (this.todate == null || this.todate == undefined) {
        this.todate = "";
      }
    }
    if (fieldName === "birthDate") {
      this.dob = datevalue._d.toDateString();
      if (this.dob == null || this.dob == undefined) {
        this.dob = "";
      }
    }
    // Reset button visibility when dates change
    this.showSearchButton = true;
    this.showClearButton = false;
  }

  searchPatient() {
    if (this.isSearchDataValid()) {
      SwalLoaderUtility.showLoader(
        "Searching patients...",
        "Please wait while we search the records",
      );
      this.prepareDataSource();
      this.tableComponent.refresh();
      this.showSearchButton = false;
      this.showClearButton = true;
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.PleaseSelectRequiredFields"),
      );
    }
  }

  isSearchDataValid(): boolean {
    const hasFacility = this.item.facilityIdForFilter;
    const hasDateRange =
      this.fromdate &&
      this.todate &&
      this.fromdate.trim() !== "" &&
      this.todate.trim() !== "";
    const hasDob = this.dob && this.dob.trim() !== "";

    return hasFacility && (hasDateRange || hasDob);
  }

  hasFiltersApplied(): boolean {
    return (
      (this.fromdate && this.fromdate.trim() !== "") ||
      (this.todate && this.todate.trim() !== "") ||
      (this.item.facilityIdForFilter && this.item.facilityIdForFilter !== "") ||
      this.selectedCodeId !== "" ||
      this.selectedNameId !== "" ||
      this.selectedTypeId !== "" ||
      this.selectedFnameId !== "" ||
      this.selectedRegTypeId !== "" ||
      this.selectGender !== "" ||
      this.selectCityId !== "" ||
      this.selectContact !== ""
    );
  }

  showBarcode(data) {
    JsBarcode(document.getElementById("barcode"), data, {
      format: "CODE39", //Change format from CODE128 to CODE39
      displayValue: true,
      fontSize: 22,
      font: "Arial Black",
    });
  }

  printBarcode() {
    this.printerService.printDiv("barcode-container");
    this.OnModalContentClose();
  }

  calculateAge(gender) {
    let date = gender.split("/")[0].trim().split(" ");
    if (date) {
      return date[0] + " " + date[1][0];
    }
  }

  redirectToAppointment(row: PatregiModel) { }

  redirectToOrder(row: PatregiModel) {
    this.router.navigate(["cpoe/patientorder"]);
  }

  redirectToBilling(row: PatregiModel) {
    this.router.navigate(["accounts/invoice/create"]);
  }

  deleteItem(id: string) {
    this.patientRegistrationService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  create() {
    this.routeid = "";
    this.IsPatientModal = true;
    this.item = new PatientregistrationModel();
    this.Modalpopup();
  }

  Modalpopup() {
    this.modalReference = this.common.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom",
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { },
    );
  }

  OnModalContentClose() {
    this.modalReference.close();
    this.tableComponent.refresh();
  }

  OnPatientSubmit(event: any) {
    // Handle patient submission callback
    this.OnModalContentClose();
  }

  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }

  clearFilter() {
    this.resetAllFilters();
    this.refreshTableData();
    this.showSearchButton = true;
    this.showClearButton = false;
  }

  private resetAllFilters() {
    // Reset form controls
    this.patientListformGroup.controls["fromdate"].setValue("");
    this.patientListformGroup.controls["todate"].setValue("");
    this.patientListformGroup.controls["facilityId"].setValue("");
    this.patientListformGroup.controls["birthDate"].setValue("");

    // Reset date filters
    this.fromdate = "";
    this.todate = "";
    this.dob = "";

    // Clear date input components
    if (this.dateControlstartDate) {
      this.dateControlstartDate.inputvalue = "";
    }
    if (this.dateControlendDate) {
      this.dateControlendDate.inputvalue = "";
    }

    // Reset facility filter
    this.item.facilityIdForFilter = "";

    // Reset all search filters
    this.selectedCodeId = "";
    this.selectedNameId = "";
    this.selectedTypeId = "";
    this.selectedFnameId = "";
    this.selectedRegTypeId = "";
    this.selectGender = "";
    this.selectCityId = "";
    this.selectContact = "";
    this.patientIdentificationNo = "";
  }

  private refreshTableData() {
    // Skip prepareDataSource to avoid auto-setting dates
    this.tableComponent.refresh();
  }
}

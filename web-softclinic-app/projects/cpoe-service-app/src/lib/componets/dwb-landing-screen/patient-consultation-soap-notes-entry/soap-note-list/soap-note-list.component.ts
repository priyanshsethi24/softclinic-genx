import { PatientConsultationSoapNotesService } from "./../../../../services/patient-consultation-soap-notes-service";
import { PatientConsultationSoapNotesModel } from "./../../../../models/patient-consultation-soap-notes-model";
import {
  Component,
  HostListener,
  OnInit,
  ViewChild,
  AfterViewInit,
  ChangeDetectorRef,
} from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { MatPaginator } from "@angular/material/paginator";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  CommonMethod,
  Filter,
  MaskDateInputComponent,
} from "pck-general-components";
import { DatePipe } from "@angular/common";
import { SharedService } from "./../../../../services/shared.service";
import { NotesQuestionnaireService } from "../../../../services/notes-questionnaire-service";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { PatientInfo, PatientinfoSearchComponent } from "patient-service-app";
import moment from "moment";

@Component({
  selector: "cpoe-soap-note-list",
  templateUrl: "./soap-note-list.component.html",
  styleUrls: ["./soap-note-list.component.scss"],
})
export class SoapNoteListComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator, { static: false }) paginator: MatPaginator;
  @ViewChild("dateControlstartDate", { static: false })
  dateControlstartDate: MaskDateInputComponent;
  @ViewChild("dateControlendDate", { static: false })
  dateControlendDate: MaskDateInputComponent;
  @ViewChild("patientInfoComponent", { static: true })
  public patientInfoComponent: PatientinfoSearchComponent;
  dataSource = new MatTableDataSource<any>([]);
  patientInfo: PatientInfo = new PatientInfo();

  ngAfterViewInit() {
    this.dataSource.paginator = null;
  }
  columns: any[] = [];
  displayedColumns: string[] = [];
  patientList: any;
  primaryConsultantData: CommonDropdownModel[] = [];
  ganderdata: CommonDropdownModel[];
  questionList: any[] = [];
  isLoading: boolean = false;
  totalCount: number = 0;
  tableMaxHeight: string = "500px";
  showPagination: boolean = true;
  showActionFilter: boolean = false;
  selectedColumnItems: any[] = [];
  showSrNoColumn: boolean = false;
  showLinkColumn: boolean = false;
  showActionColumn: boolean = false;
  showFooterRow: boolean = false;
  showColumnSettings: boolean = false;
  columnVisibility: { [key: string]: boolean } = {};
  footerBgColor: string = "#FFFFFF";
  footerFontColor: string = "#666666";
  footerRow: any = {};
  expandedElement: any;
  text: string = "Appointment";
  canExpandDetailRow: boolean = false;
  actionalign: string = "center";
  actionColumnsList: any[] = [];
  filter: any = {
    page: 1,
    perPage: 10,
    fromDate: "",
    toDate: "",
    facilityId: "",
    patientId: "",
    patientTypeId: "",
    ageGroup: "",
    ageFrom: "",
    ageTo: "",
    provisionalDiagnosis: "",
    differentialDiagnosis: "",
    finalDiagnosis: "",
    mobileNo: "",
  };
  ageGroupData: any[] = [
    { value: "0-15", label: "0-15 years" },
    { value: "16-30", label: "16-30 years" },
    { value: "31-45", label: "31-45 years" },
    { value: "46-60", label: "46-60 years" },
    { value: "61-75", label: "61-75 years" },
    { value: "custom", label: "Custom" },
  ];
  showCustomAgeInputs: boolean = false;
  facilityData: any[] = [];
  patientData: any[] = [];
  patientTypeData: CommonDropdownModel[] = [];
  fromdate: string = "";
  todate: string = "";
  pageSize: number = 10;
  noDataFoundString: string = "No records found";

  soapNotesFormGroup = new FormGroup({
    fromdate: new FormControl(),
    todate: new FormControl(),
    facilityId: new FormControl(),
    patientId: new FormControl(),
    patientTypeId: new FormControl(),
    ageGroup: new FormControl(),
    ageFrom: new FormControl(),
    ageTo: new FormControl(),
  });

  activeFilterColumn: string = "";
  activeFilterValue: string = "";

  constructor(
    public translationService: ResourceTranslationService,
    private sharedservice: SharedService,
    private datePipe: DatePipe,
    private commonmethod: CommonMethod,
    public notesQuestionnaireService: NotesQuestionnaireService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  onAgeGroupChange(selectedValue: string) {
    if (selectedValue === "custom") {
      this.showCustomAgeInputs = true;
      this.filter.ageFrom = "";
      this.filter.ageTo = "";
    } else {
      this.showCustomAgeInputs = false;
      const [fromAge, toAge] = selectedValue.split("-").map(Number);
      this.filter.ageFrom = fromAge.toString();
      this.filter.ageTo = toAge.toString();
      this.soapNotesFormGroup.controls["ageFrom"].setValue(fromAge);
      this.soapNotesFormGroup.controls["ageTo"].setValue(toAge);
    }
    this.filter.ageGroup = selectedValue;
  }

  async ngOnInit() {
    this.loadColumnSettings();
    this.fromdate = new Date().toDateString();
    this.todate = new Date().toDateString();
    this.soapNotesFormGroup.controls["fromdate"].setValue(this.fromdate);
    this.soapNotesFormGroup.controls["todate"].setValue(this.todate);
    let userId = this.commonmethod.getTokenValue("UserId");
    await this.commonmethod
      .getFacilityUserRole(userId)
      .then((response: any) => {
        this.facilityData = response;
      });

    this.loadPatientData();

    await this.sharedservice.getSystemSetting(userId).then((response) => {
      if (response) {
        this.filter.facilityId = response.facilityId;
        this.soapNotesFormGroup.controls["facilityId"].setValue(
          response.facilityId
        );
      }
    });

    await this.sharedservice
      .fetchOdataPatientType("", "id,name,displayName", true)
      .then((response: any) => {
        if (response && response.value) {
          this.patientTypeData = response.value;
        } else if (Array.isArray(response)) {
          this.patientTypeData = response;
        } else {
          this.patientTypeData = [];
        }
      })
      .catch((error) => {
        this.patientTypeData = [];
      });

    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    const filter = new Filter();
    filter.page = this.filter.page;
    filter.perPage = this.filter.perPage;

    this.patientConsultationSoapNotesService
      .getPatientConsultation(
        filter,
        "",
        this.filter.facilityId,
        this.filter.patientId,
        this.fromdate,
        this.todate,
        this.filter.ageFrom || "",
        this.filter.ageTo || "",
        "",
        "",
        this.filter.patientTypeId || ""
      )
      .then((response: any) => {
        this.totalCount =
          parseInt(response.headers?.get("totalcount")) ||
          response.totalCount ||
          response.count ||
          response.total ||
          response.body?.length ||
          0;
        var pateintIds = response.body.map((x) => x.patientId);
        this.BindMasterData(pateintIds).then(() => {
          this.processData(response.body);
          setTimeout(() => {
            if (this.paginator) {
              this.paginator.length = this.totalCount;
              this.paginator.pageIndex = this.filter.page - 1;
              this.paginator.pageSize = this.filter.perPage;
              this.paginator._intl.getRangeLabel = (
                page: number,
                pageSize: number,
                length: number
              ) => {
                const startIndex = page * pageSize + 1;
                const endIndex = Math.min((page + 1) * pageSize, length);
                return `${startIndex} – ${endIndex} of ${length}`;
              };
              this.cdr.detectChanges();
            }
          }, 0);
          this.isLoading = false;
        });
      });
  }

  private BindMasterData(pateintIds: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getPatientListDistinct(pateintIds),
        this.sharedservice.geConsultingDoctorList(),
        this.sharedservice.fetch_Enum_From_PatientService("Gender"),
      ]).then(function (response: any) {
        current.patientList = response[0];
        current.primaryConsultantData = response[1];
        current.ganderdata = response[2];
        resolve();
      });
    });
  }

  private processData(soapNotes: any[]) {
    this.notesQuestionnaireService
      .fetchOdata("", "id,name,displayName,responseType")
      .then((response: any) => {
        this.questionList = response.value;
        this.buildDynamicTable(soapNotes);
      });
  }

  private buildDynamicTable(soapNotes: any[]) {
    const dynamicColumns = new Set<string>();
    const dynamicColumnNames = new Set<string>();

    soapNotes.forEach((element: PatientConsultationSoapNotesModel) => {
      element.provisionalDiagnosis = element.provisionalDiagnosis || "";
      element.differentialDiagnosis = element.differentialDiagnosis || "";
      element.finalDiagnosis = element.finalDiagnosis || "";

      const patientName = this.patientList.find(
        (x) => x.id === element.patientId
      );
      if (patientName) {
        element.name = patientName.displayName;
        element.mobileNo =
          patientName?.patientContactDetails?.[0]?.mobileNo || "";
        element.bloodGroup = patientName?.bloodGroup || "";
        element.guardianMobileNo =
          patientName?.patientGuardianDetails?.guardianMobileNo || "";

        if (patientName.patienttypeId && this.patientTypeData.length > 0) {
          const patientType = this.patientTypeData.find(
            (x) => x.id === patientName.patienttypeId
          );
          element.patientTypeName =
            patientType?.displayName || patientType?.name || "";
        } else {
          element.patientTypeName = "";
        }

        this.commonmethod
          .generateAddressFromObject(patientName?.patientContactDetails?.[0])
          .then((add) => {
            element.address = add;
          });
        const genderId = this.ganderdata.find(
          (x) => x.id === patientName.gender
        );
        if (genderId) {
          element.gender = genderId.displayName;
        } else {
          element.gender = "";
        }
        if (patientName.dob) {
          const genderName = genderId ? genderId.displayName : "";
          element.AgeCalculate = this.CalculateAgeGender(
            patientName.dob,
            genderName
          );
        }
      }

      const Doctor = this.primaryConsultantData.find(
        (x) => x.id === element.doctorId
      );
      if (Doctor) {
        if (Doctor.displayName) element.doctorName = Doctor.displayName;
        else element.doctorName = Doctor.name;
      } else {
        element.doctorName = "";
      }

      if (element.soapNotesDate) {
        element.soapNotesDate =
          this.datePipe.transform(
            new Date(element.soapNotesDate),
            this.commonmethod.datepipeFormat
          ) +
          " " +
          this.datePipe.transform(
            new Date("01/01/0001 " + element.soapNotesTime),
            this.commonmethod.timeFormat
          );
      }

      // Extract dynamic portlet data
      if (element.portletDetails && element.portletDetails.length > 0) {
        element.portletDetails.forEach((portlet) => {
          if (portlet.dynemicPortletValue) {
            try {
              const dynemicData = JSON.parse(portlet.dynemicPortletValue);
              dynemicData.forEach((item) => {
                const question = this.questionList.find(
                  (q) => q.id === item.question
                );
                if (question) {
                  const responseType = question.responseType;
                  if (
                    responseType !== "MULTIPLEANSWERS" &&
                    responseType !== "TABLE" &&
                    !responseType?.startsWith("DRAWINGPAD")
                  ) {
                    const questionName = question.name;
                    dynamicColumns.add(item.question);
                    dynamicColumnNames.add(questionName);
                    element[item.question] = item.answer;
                  }
                } else {
                  dynamicColumns.add(item.question);
                  dynamicColumnNames.add(item.question);
                  element[item.question] = item.answer;
                }
              });
            } catch (e) {
              console.error("Error parsing dynemicPortletValue:", e);
            }
          }
        });
      }
    });

    // Apply diagnosis filters
    let filteredNotes = soapNotes;
    if (this.filter.provisionalDiagnosis) {
      filteredNotes = filteredNotes.filter(note => 
        note.provisionalDiagnosis?.toLowerCase().includes(this.filter.provisionalDiagnosis.toLowerCase())
      );
    }
    if (this.filter.differentialDiagnosis) {
      filteredNotes = filteredNotes.filter(note => 
        note.differentialDiagnosis?.toLowerCase().includes(this.filter.differentialDiagnosis.toLowerCase())
      );
    }
    if (this.filter.finalDiagnosis) {
      filteredNotes = filteredNotes.filter(note => 
        note.finalDiagnosis?.toLowerCase().includes(this.filter.finalDiagnosis.toLowerCase())
      );
    }
    if (this.filter.mobileNo) {
      filteredNotes = filteredNotes.filter(note => 
        note.mobileNo?.toLowerCase().includes(this.filter.mobileNo.toLowerCase())
      );
    }

    // Set up columns
    const staticColumns = [
      {
        displayName: "Visit Number",
        fieldName: "visitNumberId",
        isDefault: true,
      },
      { displayName: "Date", fieldName: "soapNotesDate", isDefault: true },
      { displayName: "Patient Name", fieldName: "name", isDefault: true },
      {
        displayName: "Patient Type",
        fieldName: "patientTypeName",
        isDefault: true,
      },
      { displayName: "Age", fieldName: "AgeCalculate", isDefault: true },
      { displayName: "Consultant", fieldName: "doctorName", isDefault: true },
      { displayName: "Mobile Number", fieldName: "mobileNo", isDefault: true },
      { displayName: "Address", fieldName: "address", isDefault: true },
      { displayName: "Blood Group", fieldName: "bloodGroup", isDefault: true },
      {
        displayName: "Guardian Mobile Number",
        fieldName: "guardianMobileNo",
        isDefault: false,
      },
      {
        displayName: "Provisional Diagnosis",
        fieldName: "provisionalDiagnosis",
        isDefault: false,
      },
      {
        displayName: "Differential Diagnosis",
        fieldName: "differentialDiagnosis",
        isDefault: false,
      },
      {
        displayName: "Final Diagnosis",
        fieldName: "finalDiagnosis",
        isDefault: false,
      },
    ];

    const dynamicColumnsArray = Array.from(dynamicColumnNames).map(
      (name, index) => ({
        displayName: name,
        fieldName: Array.from(dynamicColumns)[index],
        isDefault: false,
      })
    );

    this.columns = [...staticColumns, ...dynamicColumnsArray];

    // Initialize column visibility
    this.columns.forEach((col) => {
      if (this.columnVisibility[col.fieldName] === undefined) {
        this.columnVisibility[col.fieldName] = col.isDefault;
      }
    });

    this.updateDisplayedColumns();
    this.dataSource.data = filteredNotes;
  }

  onPageChange(event: any) {
    this.filter.page = event.pageIndex + 1;
    this.filter.perPage = event.pageSize;
    this.loadData();
  }

  public CalculateAgeGender(
    dob: any,
    gender: string,
    gnderreq: boolean = true
  ) {
    const [year, month, day] = this.CalculateAge(dob);
    let agecomb = "";

    if (year > 0) {
      agecomb = year + " Yrs";
    } else if (month > 0) {
      agecomb = month + " Mon";
    } else if (day >= 0) {
      agecomb = day === 1 ? day + " D" : day + " Dys";
    }

    return gnderreq ? (agecomb ? agecomb + " / " + gender : gender) : agecomb;
  }

  public CalculateAge(dobDate: any) {
    const currentDate = moment();
    const birthDate = moment(dobDate, "YYYY/MM/DD");

    const years = currentDate.diff(birthDate, "years");
    birthDate.add(years, "years");

    const months = currentDate.diff(birthDate, "months");
    birthDate.add(months, "months");

    const days = currentDate.diff(birthDate, "days");

    return [years, months, days];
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
  }

  searchSoapNotes() {
    // Validate custom age inputs if custom is selected
    if (this.showCustomAgeInputs) {
      if (!this.validateCustomAgeInputs()) {
        return;
      }
    }

    this.filter.page = 1;
    this.filter.patientId = this.patientInfo.patientId || "";
    // Ensure facilityId is set from form control
    // amazonq-ignore-next-line
    if (this.soapNotesFormGroup.controls["facilityId"].value) {
      this.filter.facilityId =
        this.soapNotesFormGroup.controls["facilityId"].value;
    }
    // Dates are already set in onDateChange method

    // Set age group filter values
    this.filter.ageGroup =
      this.soapNotesFormGroup.controls["ageGroup"].value || "";
    if (this.showCustomAgeInputs) {
      this.filter.ageFrom =
        this.soapNotesFormGroup.controls["ageFrom"].value || "";
      this.filter.ageTo = this.soapNotesFormGroup.controls["ageTo"].value || "";
    }

    this.loadData();
  }

  clearFilter() {
    this.fromdate = "";
    this.todate = "";
    this.filter.facilityId = "";
    this.filter.patientId = "";
    this.filter.patientTypeId = "";
    this.filter.ageGroup = "";
    this.filter.ageFrom = "";
    this.filter.ageTo = "";
    this.filter.provisionalDiagnosis = "";
    this.filter.differentialDiagnosis = "";
    this.filter.finalDiagnosis = "";
    this.filter.mobileNo = "";
    this.showCustomAgeInputs = false;
    this.patientInfo = new PatientInfo();

    // Reset form controls individually to ensure proper clearing
    this.soapNotesFormGroup.controls["facilityId"].setValue("");
    this.soapNotesFormGroup.controls["fromdate"].setValue("");
    this.soapNotesFormGroup.controls["todate"].setValue("");
    this.soapNotesFormGroup.controls["patientId"].setValue("");
    this.soapNotesFormGroup.controls["patientTypeId"].setValue("");
    this.soapNotesFormGroup.controls["ageGroup"].setValue("");
    this.soapNotesFormGroup.controls["ageFrom"].setValue("");
    this.soapNotesFormGroup.controls["ageTo"].setValue("");
    this.soapNotesFormGroup.controls["ageFrom"].clearValidators();
    this.soapNotesFormGroup.controls["ageTo"].clearValidators();
    this.soapNotesFormGroup.controls["ageFrom"].updateValueAndValidity();
    this.soapNotesFormGroup.controls["ageTo"].updateValueAndValidity();

    this.filter.page = 1;
    this.loadData();
  }

  onFacilitySelection(event) {
    this.filter.facilityId = event;
    this.soapNotesFormGroup.controls["facilityId"].setValue(event);
    this.filter.page = 1;
    this.loadData();
  }

  onPatientSelection(event) {
    this.filter.patientId = event;
    this.filter.page = 1;
    this.loadData();
  }

  onPatientTypeSelection(event) {
    this.filter.patientTypeId = event;
    this.soapNotesFormGroup.controls["patientTypeId"].setValue(event);
  }

  loadPatientData() {
    // Load all patients for dropdown
    this.sharedservice.getPatientList("").subscribe(
      (response: any) => {
        this.patientData = response.value || response;
      },
      (error) => {
        console.error("Error loading patient data:", error);
        this.patientData = [];
      }
    );
  }

  updateDisplayedColumns() {
    this.displayedColumns = this.columns
      .filter((col) => this.columnVisibility[col.fieldName])
      .map((col) => col.fieldName);

    // Always add actions column at the end
    this.displayedColumns.push("actions");
  }

  showColumnSelection() {
    this.showColumnSettings = !this.showColumnSettings;
  }

  onColumnVisibilityChange(fieldName: string, isVisible: boolean) {
    this.columnVisibility[fieldName] = isVisible;
  }

  onApplyColumn() {
    this.saveColumnSettings();
    this.updateDisplayedColumns();
    this.showColumnSettings = false;
  }

  onClearColumn() {
    const allNonDefaultVisible = this.columns
      .filter((col) => !col.isDefault)
      .every((col) => this.columnVisibility[col.fieldName]);

    this.columns.forEach((col) => {
      if (col.isDefault) {
        this.columnVisibility[col.fieldName] = true;
      } else {
        this.columnVisibility[col.fieldName] = !allNonDefaultVisible;
      }
    });
  }

  isColumnVisible(fieldName: string): boolean {
    return this.columnVisibility[fieldName] || false;
  }

  isDefaultColumn(fieldName: string): boolean {
    const column = this.columns.find((col) => col.fieldName === fieldName);
    return column ? column.isDefault : false;
  }

  getToggleButtonText(): string {
    const allNonDefaultVisible = this.columns
      .filter((col) => !col.isDefault)
      .every((col) => this.columnVisibility[col.fieldName]);
    return allNonDefaultVisible ? "Hide All" : "Show All";
  }

  sortData(event: any) {
    // Handle sorting
  }

  filterSelected(event: any, fieldName: string) {
    // Handle filter selection
  }

  selectItem(element: any) {
    // Handle item selection
  }

  menuClick(event: any, element: any) {
    // Handle menu click
  }

  onActionItemClick(actionItem: any, element: any) {
    // Handle action item click
  }

  trackById(index: number, item: any) {
    return item.id || index;
  }

  getRowColor(element: any) {
    return element.rowColor || "";
  }

  onRowDoubleClick(row: any) {
    // Navigate to soap notes entry
    this.router.navigate([
      "/cpoe/patient-soap-notes",
      row.appointmentId || "",
      row.patientId,
      row.code || "",
      row.visitNumberId || "",
      false,
      row.doctorId || "",
      row.visitTypeId || "",
      "PATIENT",
    ]);
  }

  CallBackPatientInfo(event) {
    this.filter.patientId = event.patientId;
    this.filter.page = 1;
    this.loadData();
  }

  clearSelection(args) {
    if (args === "clearCard") {
      this.patientInfo = new PatientInfo();
      this.filter.patientId = "";
      this.filter.page = 1;
      this.loadData();
    }
  }

  ExportCSV(event: any) {
    try {
      const visibleColumns = this.columns.filter(
        (col) => this.columnVisibility[col.fieldName]
      );
      const csvData = this.dataSource.data.map((row) => {
        const csvRow = {};
        visibleColumns.forEach((col) => {
          if (col.fieldName === 'soapNotesDate' && row[col.fieldName]) {
            const dateTimeParts = row[col.fieldName].split(' ');
            csvRow['Date'] = dateTimeParts[0] || '';
            csvRow['Time'] = dateTimeParts.slice(1).join(' ') || '';
          } else {
            csvRow[col.displayName] = row[col.fieldName] || "";
          }
        });
        return csvRow;
      });

      const headers = [];
      visibleColumns.forEach((col) => {
        if (col.fieldName === 'soapNotesDate') {
          headers.push('Date', 'Time');
        } else {
          headers.push(col.displayName);
        }
      });

      const csvContent = this.convertToCSV(csvData, headers);
      this.downloadCSV(csvContent, "soap-notes-list.csv");
    } catch (error) {
      console.error("Export error:", error);
    }
  }

  private convertToCSV(data: any[], headers: string[]): string {
    const csvRows = [];
    csvRows.push(headers.join(","));

    data.forEach((row) => {
      const values = headers.map((header) => {
        const value = row[header];
        return `"${String(value).replace(/"/g, '""')}"`;
      });
      csvRows.push(values.join(","));
    });

    return csvRows.join("\n");
  }

  private processDataForExport(soapNotes: any[]): Promise<any[]> {
    return new Promise((resolve) => {
      this.notesQuestionnaireService
        .fetchOdata("", "id,name,displayName,responseType")
        .then(async (response: any) => {
          this.questionList = response.value;
          await this.buildDynamicTableForExport(soapNotes);
          resolve(soapNotes);
        });
    });
  }

  private async buildDynamicTableForExport(soapNotes: any[]): Promise<void> {
    const dynamicColumns = new Set<string>();
    const dynamicColumnNames = new Set<string>();

    const promises = soapNotes.map(
      async (element: PatientConsultationSoapNotesModel) => {
        const patientName = this.patientList.find(
          (x) => x.id === element.patientId
        );
        if (patientName) {
          element.name = patientName.displayName;
          element.mobileNo =
            patientName?.patientContactDetails?.[0]?.mobileNo || "";
          element.bloodGroup = patientName?.bloodGroup || "";
          element.guardianMobileNo =
            patientName?.patientGuardianDetails?.guardianMobileNo || "";

          if (patientName.patienttypeId && this.patientTypeData.length > 0) {
            const patientType = this.patientTypeData.find(
              (x) => x.id === patientName.patienttypeId
            );
            element.patientTypeName =
              patientType?.displayName || patientType?.name || "";
          } else {
            element.patientTypeName = "";
          }

          // Wait for address generation
          try {
            element.address = await this.commonmethod.generateAddressFromObject(
              patientName?.patientContactDetails?.[0]
            );
          } catch (e) {
            element.address = "";
          }

          const genderId = this.ganderdata.find(
            (x) => x.id === patientName.gender
          );
          if (genderId) {
            element.gender = genderId.displayName;
          } else {
            element.gender = "";
          }
          if (patientName.dob) {
            element.AgeCalculate = this.commonmethod.CalculateAgeGender(
              patientName.dob,
              element.gender
            );
          }
        }

        const Doctor = this.primaryConsultantData.find(
          (x) => x.id === element.doctorId
        );
        if (Doctor) {
          if (Doctor.displayName) element.doctorName = Doctor.displayName;
          else element.doctorName = Doctor.name;
        } else {
          element.doctorName = "";
        }

        if (element.soapNotesDate) {
          element.soapNotesDate =
            this.datePipe.transform(
              new Date(element.soapNotesDate),
              this.commonmethod.datepipeFormat
            ) +
            " " +
            this.datePipe.transform(
              new Date("01/01/0001 " + element.soapNotesTime),
              this.commonmethod.timeFormat
            );
        }

        // Extract dynamic portlet data
        if (element.portletDetails && element.portletDetails.length > 0) {
          element.portletDetails.forEach((portlet) => {
            if (portlet.dynemicPortletValue) {
              try {
                const dynemicData = JSON.parse(portlet.dynemicPortletValue);
                dynemicData.forEach((item) => {
                  const question = this.questionList.find(
                    (q) => q.id === item.question
                  );
                  if (question) {
                    const responseType = question.responseType;
                    if (
                      responseType !== "MULTIPLEANSWERS" &&
                      responseType !== "TABLE" &&
                      !responseType?.startsWith("DRAWINGPAD")
                    ) {
                      const questionName = question.name;
                      dynamicColumns.add(item.question);
                      dynamicColumnNames.add(questionName);
                      element[item.question] = item.answer;
                    }
                  } else {
                    dynamicColumns.add(item.question);
                    dynamicColumnNames.add(item.question);
                    element[item.question] = item.answer;
                  }
                });
              } catch (e) {
                console.error("Error parsing dynemicPortletValue:", e);
              }
            }
          });
        }
      }
    );

    await Promise.all(promises);

    // Update columns for export
    const staticColumns = [
      {
        displayName: "Visit Number",
        fieldName: "visitNumberId",
        isDefault: true,
      },
      { displayName: "Date", fieldName: "soapNotesDate", isDefault: true },
      { displayName: "Patient Name", fieldName: "name", isDefault: true },
      {
        displayName: "Patient Type",
        fieldName: "patientTypeName",
        isDefault: true,
      },
      { displayName: "Age", fieldName: "AgeCalculate", isDefault: true },
      { displayName: "Consultant", fieldName: "doctorName", isDefault: true },
      { displayName: "Mobile Number", fieldName: "mobileNo", isDefault: true },
      { displayName: "Address", fieldName: "address", isDefault: true },
      { displayName: "Blood Group", fieldName: "bloodGroup", isDefault: true },
      {
        displayName: "Guardian Mobile Number",
        fieldName: "guardianMobileNo",
        isDefault: false,
      },
      {
        displayName: "Provisional Diagnosis",
        fieldName: "provisionalDiagnosis",
        isDefault: false,
      },
      {
        displayName: "Differential Diagnosis",
        fieldName: "differentialDiagnosis",
        isDefault: false,
      },
      {
        displayName: "Final Diagnosis",
        fieldName: "finalDiagnosis",
        isDefault: false,
      },
    ];

    const dynamicColumnsArray = Array.from(dynamicColumnNames).map(
      (name, index) => ({
        displayName: name,
        fieldName: Array.from(dynamicColumns)[index],
        isDefault: false,
      })
    );

    this.columns = [...staticColumns, ...dynamicColumnsArray];
  }

  private downloadCSV(csvContent: string, filename: string) {
    const dataStr =
      "data:text/csv;charset=utf-8," + encodeURIComponent(csvContent);
    const downloadAnchorNode = document.createElement("a");
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", filename);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  }

  onAgeGroupSelection(event: any) {
    this.filter.ageGroup = event;
    this.soapNotesFormGroup.controls["ageGroup"].setValue(event);

    if (event === "custom") {
      this.showCustomAgeInputs = true;
      // Clear age input fields for custom selection
      this.soapNotesFormGroup.controls["ageFrom"].setValue("");
      this.soapNotesFormGroup.controls["ageTo"].setValue("");
      this.filter.ageFrom = "";
      this.filter.ageTo = "";
      // Add validators for custom age inputs
      this.soapNotesFormGroup.controls["ageFrom"].setValidators([
        Validators.required,
        (control) => {
          const value = Number(control.value);
          return value >= 0 && value <= 150 ? null : { ageRange: true };
        },
      ]);
      this.soapNotesFormGroup.controls["ageTo"].setValidators([
        Validators.required,
        Validators.min(0),
        Validators.max(150),
      ]);
      this.soapNotesFormGroup.controls["ageFrom"].updateValueAndValidity();
      this.soapNotesFormGroup.controls["ageTo"].updateValueAndValidity();
    } else {
      this.showCustomAgeInputs = false;
      // Clear custom age inputs and remove validators
      this.soapNotesFormGroup.controls["ageFrom"].setValue("");
      this.soapNotesFormGroup.controls["ageTo"].setValue("");
      // Set age values for predefined age groups
      if (event && event !== "") {
        const [fromAge, toAge] = event.split("-").map(Number);
        this.filter.ageFrom = fromAge.toString();
        this.filter.ageTo = toAge.toString();
        this.soapNotesFormGroup.controls["ageFrom"].setValue(fromAge);
        this.soapNotesFormGroup.controls["ageTo"].setValue(toAge);
      } else {
        this.filter.ageFrom = "";
        this.filter.ageTo = "";
      }
      this.soapNotesFormGroup.controls["ageFrom"].clearValidators();
      this.soapNotesFormGroup.controls["ageTo"].clearValidators();
      this.soapNotesFormGroup.controls["ageFrom"].updateValueAndValidity();
      this.soapNotesFormGroup.controls["ageTo"].updateValueAndValidity();
    }

    // Reload data with new age filter
    this.filter.page = 1;
    this.loadData();
  }

  private validateCustomAgeInputs(): boolean {
    const ageFrom = this.soapNotesFormGroup.controls["ageFrom"].value;
    const ageTo = this.soapNotesFormGroup.controls["ageTo"].value;

    // Mark fields as touched to show validation errors
    this.soapNotesFormGroup.controls["ageFrom"].markAsTouched();
    this.soapNotesFormGroup.controls["ageTo"].markAsTouched();

    if (!ageFrom || !ageTo) {
      return false;
    }

    if (parseInt(ageFrom) > parseInt(ageTo)) {
      // You can add a custom error message here
      return false;
    }

    return (
      this.soapNotesFormGroup.controls["ageFrom"].valid &&
      this.soapNotesFormGroup.controls["ageTo"].valid
    );
  }

  private filterByAgeGroup(soapNotes: any[]): any[] {
    if (!this.filter.ageGroup) {
      return soapNotes;
    }

    return soapNotes.filter((note) => {
      if (!note.AgeCalculate) {
        return false;
      }

      // Extract age number from AgeCalculate string (e.g., "25 Years" -> 25)
      const ageMatch = note.AgeCalculate.match(/\d+/);
      if (!ageMatch) {
        return false;
      }

      const age = parseInt(ageMatch[0]);

      if (this.filter.ageGroup === "custom") {
        const ageFrom = parseInt(this.filter.ageFrom);
        const ageTo = parseInt(this.filter.ageTo);
        return age >= ageFrom && age <= ageTo;
      } else {
        // Handle predefined age groups
        switch (this.filter.ageGroup) {
          case "5-10":
            return age >= 5 && age <= 10;
          case "10-20":
            return age >= 10 && age <= 20;
          case "20-30":
            return age >= 20 && age <= 30;
          case "30-40":
            return age >= 30 && age <= 40;
          case "40-50":
            return age >= 40 && age <= 50;
          case "50-60":
            return age >= 50 && age <= 60;
          case "60-70":
            return age >= 60 && age <= 70;
          case "70+":
            return age >= 70;
          default:
            return true;
        }
      }
    });
  }

  showReportOverview: boolean = false;
  selectedRow: any = null;

  onReportClick(row: any) {
    this.router.navigate(["/cpoe/report-overview"], {
      queryParams: {
        patientId: row.patientId,
        appointmentId: row.appointmentId || row.id,
        visitTypeId: row.visitTypeId,
        templateId: row.templateId,
      },
    });
  }

  setActiveFilter(columnName: string) {
    this.activeFilterColumn = columnName;
    this.activeFilterValue = this.filter[columnName] || "";
  }

  applyColumnFilter() {
    if (this.activeFilterColumn) {
      this.filter[this.activeFilterColumn] = this.activeFilterValue;
      this.loadData();
    }
  }

  onFilterMenuClosed() {
    // Reset active filter tracking when menu closes
    // Keep the filter value but clear the active column reference
  }

  private loadColumnSettings() {
    const savedSettings = localStorage.getItem('soapNoteColumnSettings');
    if (savedSettings) {
      this.columnVisibility = JSON.parse(savedSettings);
    }
  }

  private saveColumnSettings() {
    localStorage.setItem('soapNoteColumnSettings', JSON.stringify(this.columnVisibility));
  }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === "KeyS") {
      event.preventDefault();
      this.searchSoapNotes();
    } else if (event.altKey && event.shiftKey && event.code === "KeyX") {
      event.preventDefault();
      this.clearFilter();
    } else if (event.altKey && event.shiftKey && event.code === "KeyE") {
      event.preventDefault();
      this.ExportCSV(event);
    }
  }
}

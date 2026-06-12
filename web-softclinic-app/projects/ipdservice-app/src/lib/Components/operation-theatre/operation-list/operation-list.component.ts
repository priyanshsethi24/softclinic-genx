import { DatePipe } from "@angular/common";
import {
  Component,
  Input,
  OnInit,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  ResourceTranslationService,
  TableActionColumn,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import {
  OperationAddModel,
  OperationCalendarModel,
} from "../../../models/operation-theatre-model";
import { OperationtheatreService } from "../../../services/operationtheatre-service";
import { SharedService } from "../../../services/SharedService";
import moment from "moment";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { OperationAddComponent } from "../operation-add/operation-add.component";

@Component({
  selector: "ipd-operation-list",
  templateUrl: "./operation-list.component.html",
  styleUrls: ["./operation-list.component.css"],
})
export class OperationListComponent implements OnInit {
  @Input() tableListName: string = "Operation-Theatre-List";
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("operationAdd", { static: true })
  operationAdd: OperationAddComponent;

  @Input() dashboardOperationChanges: boolean;
  @Input() selectedHospitalId: string = "";
  @Input() selectedDepartmentId: string = "";
  @Input() selectedClinicId: string = "";
  @Input() selectedDoctorId: string = "";
  @Input() operationFromDate: string = "";
  @Input() operationToDate: string = "";
  @Input() operationStatus: string = "";
  private isApiInProgress: boolean = false;
  doctorData: CommonDropdownModel[] = [];
  AnesthesiologistData: CommonDropdownModel[] = [];
  procedureData: CommonDropdownModel[] = [];
  statusData: CommonDropdownModel[] = [];
  clinicData: any[] = [];
  patientData: CommonDropdownModel[] = [];
  facilityData: CommonDropdownModel[] = [];
  clinicDisplayData: CommonDropdownModel[] = [];
  serviceTypeIds: any[] = ["f9a5df85-d9f4-4638-8d37-1a6817c6e151"];

  item: OperationAddModel;
  ItemData: OperationCalendarModel = new OperationCalendarModel();
  modalReference: NgbModalRef;
  filter: Filter = new Filter();
  selectedPatientId: any = "";
  selectedProcedureId: any = "";

  constructor(
    public commonmethod: CommonMethod,
    public operationservice: OperationtheatreService,
    public sharedservice: SharedService,
    public datepipe: DatePipe,
    private csvexportservice: CsvExportService,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit(): void {
    this.prepareDataSource();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (
      changes.selectedHospitalId ||
      changes.selectedDepartmentId ||
      changes.selectedClinicId ||
      changes.dashboardOperationChanges
    ) {
      this.prepareDataSource();
    }
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "OperationTheatre.Date",
      name: "operationDate",
      orderBy: "operationDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "OperationTheatre.OperationStartTime",
      name: "operationStartTime",
      orderBy: "operationStartTime",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "OperationTheatre.OperationEndTime",
      name: "operationEndTime",
      orderBy: "operationEndTime",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.PatientName",
      name: "patientName",
      orderBy: "patientName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "SubMenu.Procedure",
      name: "serviceName",
      orderBy: "serviceName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentOutPatient.hospital",
      name: "facilityName",
      orderBy: "facilityName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionList.Room",
      name: "clinicName",
      orderBy: "clinicName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Doctor",
      name: "doctorName",
      orderBy: "doctorName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "OperationTheatre.AnesthesiologistName",
      name: "anesthesiologistName",
      orderBy: "anesthesiologistName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "OperationTheatre.Anaesthesia",
      name: "anaesthesia",
      orderBy: "anaesthesia",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "operationStatus",
      orderBy: "operationStatus",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            resolve(response);
          });
        })
    );
    this.tableComponent.refresh();
  }

  public ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isApiInProgress) {
        reject("API already in progress");
        return;
      }

      // Wait for user preferences to be loaded
      if (
        !this.selectedHospitalId &&
        !this.selectedDepartmentId &&
        !this.selectedClinicId
      ) {
        setTimeout(() => {
          this.ProcessDataMapping(filter).then(resolve).catch(reject);
        }, 200);
        return;
      }
      this.isApiInProgress = true;
      SwalLoaderUtility.showLoader();

      const selectedId = "";
      // this.fromdate = "";
      // this.todate = "";
      if (!filter.orderBy) {
        filter.direction = "desc";
        filter.orderBy = "operationDate";
      }

      this.operationservice
        .getOperationList(
          filter,
          selectedId,
          this.selectedPatientId,
          this.selectedProcedureId,
          this.selectedHospitalId,
          this.selectedDepartmentId,
          this.selectedClinicId,
          this.selectedDoctorId,
          this.operationFromDate,
          this.operationToDate,
          this.operationStatus
        )
        .then((response: any) => {
          var departmentIds = response.body.map((x) => x.departmentId);
          var patientIds = response.body.map((x) => x.patientId);
          this.BindMasterData(departmentIds, patientIds)
            .then(() => {
              response.body.forEach((element: OperationAddModel) => {
                const doctorName = this.doctorData?.find(
                  (x) => x.id === element?.doctorId
                );
                if (doctorName) {
                  element.doctorName = doctorName?.name ?? "";
                }

                const anesthesiologistName = this.AnesthesiologistData?.find(
                  (x) => x.id === element?.anesthesiologistId
                );
                if (anesthesiologistName) {
                  element.anesthesiologistName =
                    anesthesiologistName?.name ?? "";
                } else {
                  element.anesthesiologistName = "";
                }

                const patientName = this.patientData?.find(
                  (x) => x.id === element?.patientId
                );
                if (patientName) {
                  element.patientName = patientName?.displayName ?? "";
                }

                const servicename = this.procedureData?.find(
                  (x) => x.id === element?.serviceId
                );
                if (servicename) {
                  element.serviceName = servicename?.name ?? "";
                }

                const facilityName = this.facilityData?.find(
                  (x) => x.id === element?.facilityId
                );
                if (facilityName) {
                  element.facilityName = facilityName?.name ?? "";
                }

                const statusname = this.statusData?.find(
                  (x) => x.id === element?.operationStatus
                );
                if (statusname) {
                  element.operationStatus = statusname?.displayName ?? "";
                }

                const clinicName = this.clinicData?.find(
                  (x) => x.clinicId === element?.clinicId
                );
                if (clinicName) {
                  element.clinicName = clinicName?.displayName ?? "";
                }

                element.operationStartTime = element.operationStartTime
                  ? this.datepipe.transform(
                      new Date("01/01/0001 " + element.operationStartTime),
                      this.commonmethod.timeFormat
                    )
                  : "";

                element.operationEndTime = element.operationEndTime
                  ? this.datepipe.transform(
                      new Date("01/01/0001 " + element.operationEndTime),
                      this.commonmethod.timeFormat
                    )
                  : "";

                element.operationDate = element.operationDate
                  ? this.datepipe.transform(
                      element.operationDate,
                      this.commonmethod.datepipeFormat
                    )
                  : "";

                /*element.operationDate = this.datepipe.transform(new Date(), 'yyyy-MM-dd');
                this.itemOrder.orderTime = this.datepipe.transform(this.itemOrder.orderDate, 'hh:mm');

                /*const patientinfo = this.patientData.find(
                  (x) => x.id === element.patientId
                );
                if (patientinfo) {
                  //element.patientName = patientinfo.displayName;
                  element.crNumber = patientinfo.code;

                  const empprefix = this.employeePrefix.find(
                    (x) => x.id === patientinfo.patientprefixId
                  );

                  if (empprefix) {
                    element.prefixnName = empprefix.displayName;
                    element.patientName = empprefix.displayName + " " + patientinfo.displayName;
                  }
                  // var dobDate = this.commonmethod.CalculateAgeGender(patientinfo.dob, patientinfo.gender);
                  // element.ageGenderCombine = dobDate;
                  const gandar = this.ganderdata.find(
                    (y) => y.id === patientinfo.gender
                  );
                  if (gandar) {
                    element.gender = this.commonmethod.CalculateAgeGender(patientinfo.dob, gandar.displayName);
                  }
                }
                element.dateAdmission = this.datepipe.transform(new Date(Date.parse(element.admissionDate)), this.commonmethod.dateTimepipeFormat);

                

                const wardinfo = this.wardData.find(
                  (x) => x.id === element.wardId
                );
                if (wardinfo) {
                  element.wardName = wardinfo.displayName;
                }

                const roomInfo = this.roomData.find(
                  (x) => x.id === element.roomId
                );
                element.roomName = '';
                if (roomInfo && roomInfo.displayName) {
                  element.roomName = roomInfo.displayName;
                }

                const bedinfo = this.bedData.find(
                  (x) => x.id === element.bedId
                );
                element.bedName = '';
                if (bedinfo) {
                  element.bedName = bedinfo.displayName;
                }

                element.combineName = element.wardName + ' - ' + element.bedName;
                //element.combineName = element.wardName + ' - ' + element.roomName

                if (element.dischargeDate == '0001-01-01T00:00:00') {
                  element.dischargeDate = '';
                }

                if (element.expectedLengthOfDays) {
                  var addDate = this.datepipe.transform(element.admissionDate, 'dd-MM-yyyy');
                  element.edod = moment(addDate, "DD-MM-YYYY").add(element.expectedLengthOfDays, 'days').format('DD/MM/YYYY');
                } else {
                  element.edod = '';
                }*/
              });
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              resolve(response);
            })
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              reject(reason);
            });
        })
        .catch((reason) => {
          SwalLoaderUtility.hideLoader();
          this.isApiInProgress = false;
          reject(reason);
        });
    });
  }

  private BindMasterData(
    departmentIds: string[],
    patientIds: string[]
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.geConsultingDoctorList(),
        // this.sharedservice.fetchOdataServices("ServiceTypeId eq f9a5df85-d9f4-4638-8d37-1a6817c6e151", '*'),
        this.sharedservice.getServicesByTypes(this.serviceTypeIds),
        this.sharedservice.fetch_Enum_Operationstatus("OperationStatus"),
        this.sharedservice.getClinicList(
          "locationTypeId eq 'OPERATIONTHEATRE' ",
          ""
        ),
        this.sharedservice.getClinicRC(
          "",
          "id,name,displayName,departmentId,clinicId"
        ),
        this.sharedservice.getPatientListDist(patientIds),
        this.sharedservice.getfacilitylist("", ""),
        this.sharedservice.getDepartmentLists("", ""),
        this.sharedservice.getEmployeeListByEmployeeType(
          "528ea1ce-2eae-4423-a7bb-6c30f39d1b70"
        ), // EmployeeType-Anaesthetist
      ]).then(function (response: any) {
        current.doctorData = response[0];
        current.procedureData = response[1];
        current.statusData = response[2];
        current.clinicDisplayData = response[3].value;
        current.clinicData = response[4].value;

        current.clinicData = response[4].value.filter(
          (thing, i, arr) =>
            arr.findIndex((t) => t.clinicId === thing.clinicId && t.name) === i
        );

        response[4].value.forEach((element) => {
          if (
            current.clinicDisplayData &&
            element.clinicId != "00000000-0000-0000-0000-000000000000" &&
            current.clinicDisplayData.length > 0
          ) {
            var data = current.clinicDisplayData.find(
              (x) => x.id == element.clinicId
            )
              ? current.clinicDisplayData.find((x) => x.id == element.clinicId)
                  .displayName
              : "";
            if (data) {
              element.displayName = data;
              element.name = data;
            }
          }
        });
        current.patientData = response[5];
        current.facilityData = response[6].value;
        current.AnesthesiologistData = response[8];
        resolve();
      });
    });
  }

  public OTSchedulActionColumns: TableActionColumn[] = [
    // {
    //   icon: "medication",
    //   title: "calendarview.STARTCONSULTANTAION",
    //   click: (row: any) => {
    //     return false;
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if (row.appointmentStatus == "NO_SHOW" || row.appointmentStatus == "CANCELLED" || row.appointmentStatus == "MARKEDFORCANCELLATION") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
        console.log("Selected Row Data : ", row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  redirectToEdit(row: OperationAddModel) {
    this.item = row;

    if (this.item.facilityId) this.ItemData.hospital = this.item.facilityId;
    if (this.item.departmentId)
      this.ItemData.departmentId = this.item.departmentId;
    if (this.item.clinicId) this.ItemData.clinicId = this.item.clinicId;
    if (this.item.serviceId) this.ItemData.serviceId = this.item.serviceId;
    this.operationAdd.setOperationDate(
      row.operationDate,
      "Edit",
      "",
      "",
      "",
      row
    );
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "patientName") {
      if (selectedColumn) this.selectedPatientId = selectedColumn.id;
      else this.selectedPatientId = "";
    }
    if (event.columnName === "serviceName") {
      if (selectedColumn) this.selectedProcedureId = selectedColumn.id;
      else this.selectedProcedureId = "";
    }
    this.tableComponent.refresh();
  }

  ExportCSV(event: any) {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body
      );
    });
  }
}

import { DatePipe } from "@angular/common";
import {
  Component,
  Input,
  OnInit,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  ResourceTranslationService,
  TableComponent,
} from "pck-general-components";
import { DirectAdmission } from "../../../models/directadmission-model";
import { SharedService } from "../../../services/SharedService";
import { admissiontypemasterService } from "../../../services/admissiontypemasterService";
import { DirectAdmissionService } from "../../../services/directadmission-service";

@Component({
  selector: "ipd-admission-patienthistory",
  templateUrl: "./admission-patienthistory.component.html",
  styleUrls: ["./admission-patienthistory.component.scss"],
})
export class AdmissionPatienthistoryComponent implements OnInit {
  @Input() tableListName: string = "Admission-PatientHistory-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  constructor(
    public translationService: ResourceTranslationService,
    public sharedService: SharedService,
    private commonmethod: CommonMethod,
    public datepipe: DatePipe,
    private admissiontypemasterService: admissiontypemasterService,
    private directAdmissionService: DirectAdmissionService
  ) {}

  @Input() patientid: string;
  type: string = "both";
  mainstr: string = "";
  doctorData: any;
  admissionTypeData: any;
  directAdmissiondata: any;

  ngOnInit(): void {
    if (this.type == "both") {
      this.mainstr = "'INPATIENT','OUTPATIENT'";
    }
    this.prepareDataSource();
  }

  public ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      const selectedId = this.mainstr;

      this.sharedService
        .getVisitData(
          "patientId in (" +
            this.patientid +
            ") and visitType in(" +
            selectedId +
            ")",
          "*"
        )
        .then((response: any) => {
          var refids = response.value.map((x) => x.refId);
          console.log(refids);

          if (refids.length > 0) {
            this.BindMasterData(refids)
              .then(() => {
                response.value.forEach((element) => {
                  const doctorName = this.doctorData.find(
                    (x) => x.id === element.doctorId
                  );
                  if (doctorName) {
                    element.consultantName = doctorName.name;
                  }

                  const itemnew = this.directAdmissiondata.find(
                    (x) => x.id == element.refId
                  );
                  if (element.visitType == "INPATIENT" && itemnew) {
                    const adtype = this.admissionTypeData.find(
                      (x) => x.id === itemnew.admissionType
                    );
                    if (adtype) {
                      element.consultantAdmissionType = adtype.displayName;
                    }
                  } else {
                    element.consultantAdmissionType = "";
                  }

                  element.visitAdmission = this.datepipe.transform(
                    new Date(Date.parse(element.createdAt)),
                    this.commonmethod.dateTimepipeFormat
                  );

                  if (element.visitType == "INPATIENT" && itemnew) {
                    if (
                      itemnew.dischargeDate != "0001-01-01T00:00:00" &&
                      itemnew.admissionStatus != "ADMITTED"
                    ) {
                      element.discharge = this.datepipe.transform(
                        new Date(Date.parse(itemnew.dischargeDate)),
                        this.commonmethod.dateTimepipeFormat
                      );
                    } else {
                      element.discharge = "";
                    }
                  } else {
                    element.discharge = "";
                  }
                });
                resolve(response.value);
              })
              .catch((reason) => {
                reject(reason);
              });
          } else {
            resolve(refids);
          }
        })
        .catch((reason) => {
          reject(reason);
        });
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.patientid) {
      this.patientid = changes.patientid.currentValue;
      this.tableComponent.refresh();
    }
  }
  private BindMasterData(refids: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.geConsultingDoctorList(),
        this.admissiontypemasterService.fetchOdata("", ""),
        this.directAdmissionService.fetchOdata("id in(" + refids + ")", "*"),
      ]).then(function (response: any) {
        current.doctorData = response[0];
        current.admissionTypeData = response[1].value;
        current.directAdmissiondata = response[2].value;
        resolve();
      });
    });
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            resolve(response);
          });
        })
    );
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    this.tableComponent.refresh();
  }

  onVisitTypeChange(event) {
    if (event.value == "OP") {
      this.mainstr = "'OUTPATIENT'";
    } else if (event.value == "IP") {
      this.mainstr = "'INPATIENT'";
    } else if (event.value == "Both") {
      this.mainstr = "'INPATIENT','OUTPATIENT'";
    }
    this.tableComponent.refresh();
  }
}

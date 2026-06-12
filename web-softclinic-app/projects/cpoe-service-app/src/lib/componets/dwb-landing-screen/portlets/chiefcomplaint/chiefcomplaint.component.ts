import { OnChanges, SimpleChanges } from "@angular/core";
import { SoapnotestamplateService } from "./../../../../services/soapnotestamplate-service";
import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { SoapNoteChiefComplaintsModel } from "../../../../models/soapnotechiefcomplaints-model";
import { PatientChiefComplaintsComponent } from "../../portlets/patient-chief-complaints/patient-chief-complaints.component";
import { SoapnotechiefcomplaintsService } from "../../../../services/soapnotechiefcomplaints.service";
import { ChiefComplaintsService } from "../../../../services/chief-complaints-service";
import { DiagnosisService } from "../../../../services/Diagnosis-service";
import {
  CommonDropdownModel,
  Filter,
  CommonMethod,
} from "pck-general-components";
import { DatePipe } from "@angular/common";
import { SharedService } from "../../../../services/shared.service";
import { NgxSpinnerService } from "ngx-spinner";

@Component({
  selector: "cpoe-chiefcomplaint",
  templateUrl: "./chiefcomplaint.component.html",
  styleUrls: ["./chiefcomplaint.component.scss"],
})
export class ChiefcomplaintComponent implements OnInit, OnChanges {
  @ViewChild("PatientChiefComplaintsComponent", { static: false })
  public PatientChiefComplaintsComponent: PatientChiefComplaintsComponent;

  @Input() ChiefComplaintsData: any = [];
  ChiefComplaintslist: CommonDropdownModel[] = [];
  durationData: CommonDropdownModel[] = [];
  problemsDisplayData: any;
  filter = new Filter();
  @Input() appointmentId: string = "";
  @Input() patientId: string = "";
  selectedCodeId: any;
  allItem: any;
  data: any;
  isViewEnable: boolean = false;
  multipleChief: boolean = false;
  isChiefComplaint: boolean = false;

  constructor(
    public soapnotestamplateService: SoapnotestamplateService,
    public soapnotechiefcomplaintsService: SoapnotechiefcomplaintsService,
    private chiefcomplaintservice: ChiefComplaintsService,
    public diagnosisService: DiagnosisService,
    public datepipe: DatePipe,
    public sharedservice: SharedService,
    public commonmethod: CommonMethod,
    public spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.isChiefComplaint = false;
    this.bindSoapChiefComplains();
    // this.prepareDataSource();
  }
  bindSoapChiefComplains(): Promise<void> {
    // this.spinner.show("dynemicPortletSpinner");
    return new Promise((resolve, reject) => {
      this.ChiefComplaintsData = [];
      var selectedId = "";
      if (
        (this.patientId != "00000000-0000-0000-0000-000000000000" &&
          this.patientId != undefined) ||
        (this.appointmentId != "00000000-0000-0000-0000-000000000000" &&
          this.appointmentId != undefined)
      ) {
        // if(this.isChiefComplaint === false) {
        this.isChiefComplaint = true;
        this.soapnotechiefcomplaintsService
          .getSoapNoteChiefComplains(
            this.filter,
            selectedId,
            this.appointmentId,
            this.patientId
          )
          .then((response: any) => {
            if(response.body.length > 0) {
              var ids = response.body.map((k) => k.chiefComplainId);
              // if(this.multipleChief === false) {
              this.BindMasterData(ids).then(() => {
                this.multipleChief = true;
                response.body.forEach(
                  (element: SoapNoteChiefComplaintsModel) => {
                    if (
                      element.chiefComplainId !=
                      "00000000-0000-0000-0000-000000000000"
                    )
                      var chief = this.ChiefComplaintslist.find(
                        (x) => x.id == element.chiefComplainId
                      );
                    if(chief) {
                      element.displayName = chief.displayName;
                    } else {
                      element.displayName = element.name;
                    }
                    this.data = response.body.map((k) => k.onsetNumber);
                    if (
                      this.durationData &&
                      this.durationData.length > 0 &&
                      element.onsetDuration &&
                      element.onsetDuration !=
                        "00000000-0000-0000-0000-000000000000"
                    )
                      element.durationName = this.durationData.find(
                        (x) => x.id === element.onsetDuration
                      )
                        ? this.durationData.find(
                            (x) => x.id === element.onsetDuration
                          ).displayName
                        : "";
                    if(element.onsetNumber == 0) {
                      element.onsetNumber = undefined;
                      element.durationName = undefined;
                    }
                    /* --- element.soapNotesDate = this.datepipe.transform(new Date(element.soapNotesDate), this.commonmethod.datepipeFormat); --- */
                    //this.ChiefComplaintsData.push(element);
                  }
                );
                this.ChiefComplaintsData = response.body;
                // this.spinner.hide("dynemicPortletSpinner");
                resolve(this.ChiefComplaintsData);
              });
              // }
            } else {
              resolve(response.body);
              // this.spinner.hide("dynemicPortletSpinner");
            }
            // this.spinner.hide("dynemicPortletSpinner");
          })
          .catch((reason) => {
            // this.spinner.hide("dynemicPortletSpinner");
          });
        // }
      }
    });
  }

  private BindMasterData(ids): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.chiefcomplaintservice.fetchOdata("id in (" + ids + ")", ""),
        this.sharedservice.getUOMList("uomTypeId eq 'DURATIONPERIOD'", ""),
        ////this.diagnosisService.fetchOdata("", "name,displayName,id,description")
      ]).then(function (response: any) {
        current.ChiefComplaintslist = response[0].value;
        current.durationData = response[1].value;
        if(current.durationData) {
          current.durationData.forEach((element) => {
            element.displayName = element.name;
          });
        }
        //// current.problemsDisplayData = response[1].value;
        resolve();
      });
    });
  }

  ngOnChanges(changes: SimpleChanges) {}

  clearChiefComplaintsData() {
    this.ChiefComplaintsData = [];
  }
}

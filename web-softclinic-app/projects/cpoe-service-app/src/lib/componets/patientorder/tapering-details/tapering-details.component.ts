import { DatePipe } from "@angular/common";
import {
  Component,
  EmbeddedViewRef,
  Input,
  OnInit,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { MatTableDataSource } from "@angular/material/table";
import { MedicationdetailsModel } from "../../../models/medicationdetails-model";
import {
  SCTableComponent,
  DataSource,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
  CommonMethod,
} from "pck-general-components";
import { FrequencymasterModel } from "../../../models/frequencymaster-model";
import {
  displayTaperData,
  TaperingDetailsModel,
} from "../../../models/tapering-details-model";
import { FrequencymasterService } from "../../../services/frequencymaster-service";
import { PatientorderService } from "../../../services/patientorder-service";
import { SharedService } from "../../../services/shared.service";

@Component({
  selector: "cpoe-tapering-details",
  templateUrl: "./tapering-details.component.html",
  styleUrls: ["./tapering-details.component.scss"],
})
export class TaperingDetailsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<displayTaperData>([]);
  displayGridData: displayTaperData = new displayTaperData();
  @Input() item: TaperingDetailsModel = new TaperingDetailsModel();
  @Input() mediItem: MedicationdetailsModel = new MedicationdetailsModel();
  doseuomData: CommonDropdownModel[] = [];
  gridata: displayTaperData[] = [];
  @Input() tableListName: string = "Tapering-Details-list";
  freqMaster: any;
  routeofadministrationData: CommonDropdownModel[] = [];
  frequencyData: CommonDropdownModel[] = [];
  doseuomDaysData: CommonDropdownModel[] = [];
  taperData: CommonDropdownModel[] = [];
  durationuomData: CommonDropdownModel[] = [];
  finaldoseuomData: CommonDropdownModel[] = [];
  durationuomDaysData: CommonDropdownModel[] = [];

  formGroup = new FormGroup({
    Dose: new FormControl(null),
    Unit: new FormControl("", Validators.required),
    RouteOfAdministration: new FormControl("", Validators.required),
    Frequency: new FormControl(null),
    StartDateTime: new FormControl(null),
    Taper: new FormControl(null),
    DoseDays: new FormControl(null),
    DoseuomDays: new FormControl(null),
    Duration: new FormControl(null),
    Durationuom: new FormControl(null),
    Finaldose: new FormControl(null),
    Finaldoseuom: new FormControl(null),
    DurationDays: new FormControl(null),
    DurationuomDays: new FormControl(null),
    StartTime: new FormControl(null),
  });
  submitted = false;

  constructor(
    public translationService: ResourceTranslationService,
    private patientorderService: PatientorderService,
    private frequencymasterservice: FrequencymasterService,
    private sharedservice: SharedService,
    public datepipe: DatePipe,
    public common: CommonMethod
  ) {}

  ngOnInit() {
    this.item.stopfinaldoseafter = "1";
    this.frequencymasterservice.fetchOdata("", "").then((response: any) => {
      this.frequencyData = response.value;
    });

    this.sharedservice
      .getUOMList("uomTypeId eq 'INVENTORYUOM'", "")
      .then((response: any) => {
        this.doseuomData = response.value;
        this.doseuomDaysData = response.value;
        this.finaldoseuomData = response.value;
      });

    this.patientorderService.fetch_Enum("TaperMode").then((response) => {
      this.taperData = response;
    });

    this.sharedservice
      .getDurationUOMList("uomTypeId eq 'DURATIONPERIOD'", "")
      .then((response: any) => {
        this.durationuomData = response.value;
        this.durationuomDaysData = response.value;
      });

    this.sharedservice
      .getRouteOfAdministratorList("", "")
      .then((response: any) => {
        this.routeofadministrationData = response.value;
      });
  }

  get f() {
    return this.formGroup.controls;
  }

  radioChange(item) {}

  calculateTaperingDose() {
    this.gridata = [];
    var dosecal = 0;
    var prevdoscal = 0;
    var prevEndDate = null;
    let date: Date = new Date();
    var loopVar = this.item.dose / this.item.doseDays;

    this.frequencymasterservice
      .fetchOdata("", "id,name,displayname,value")
      .then((response: any) => {
        this.freqMaster = response.value;
      });

    for (let index = 0; index < loopVar; index++) {
      let displayData = new displayTaperData();
      //const element = array[index];
      if (this.item.finaldose != dosecal) {
        if (this.item.taper.toLowerCase() === "reduce") {
          if (prevdoscal > 0) {
            dosecal = Number(prevdoscal) - this.item.finaldose;
          } else {
            dosecal = this.item.dose;
          }
        } else if (this.item.taper.toLowerCase() === "increase") {
          if (prevdoscal > 0) {
            dosecal = Number(prevdoscal) + Number(this.item.doseDays);
          } else {
            dosecal = this.item.dose;
          }
          // dosecal = this.item.dose + prevdoscal;
        }

        if (prevEndDate != null) {
          this.item.startdateandtime = this.datepipe.transform(
            new Date(prevEndDate.setDate(prevEndDate.getDate() + 1)),
            this.common.inputMomentDateFormat
          );
        }

        displayData.dose = dosecal;
        displayData.doseuom = this.doseuomData.find(
          (x) => x.id === this.item.doseuom
        ).displayName;
        displayData.frequency = this.frequencyData.find(
          (x) => x.id === this.item.frequency
        ).displayName;
        displayData.routeofadministration = this.routeofadministrationData.find(
          (x) => x.id === this.item.routeofadministration
        ).displayName;
        if (this.item.finaldose == dosecal) {
          displayData.startdateandtime =
            this.item.startdateandtime + " " + this.item.startTime;
          const startdatetime = new Date(this.item.startdateandtime);
          if (this.item.stopfinaldoseafter == "1") {
            displayData.enddateandtime =
              this.datepipe.transform(
                new Date(
                  startdatetime.setDate(
                    startdatetime.getDate() + Number(this.item.durationDays) - 1
                  )
                ),
                this.common.inputMomentDateFormat
              ) +
              " " +
              this.item.startTime;
            var frequencycal = this.freqMaster.find(
              (x) => x.id === this.item.frequency
            ).value;
            displayData.noofdose =
              frequencycal * this.item.durationDays + " Doses";
            prevEndDate = new Date(displayData.enddateandtime);
          }
        } else {
          var frequencycal = this.freqMaster.find(
            (x) => x.id === this.item.frequency
          ).value;
          displayData.noofdose =
            frequencycal * this.item.durationDays + " Doses";
          displayData.startdateandtime =
            this.item.startdateandtime + " " + this.item.startTime;
          const startdatetime = new Date(this.item.startdateandtime);
          displayData.enddateandtime =
            this.datepipe.transform(
              new Date(
                startdatetime.setDate(
                  startdatetime.getDate() + Number(this.item.duration) - 1
                )
              ),
              this.common.inputMomentDateFormat
            ) +
            " " +
            this.item.startTime;
          prevEndDate = new Date(displayData.enddateandtime);
        }
        prevdoscal = dosecal;
        this.gridata.push(displayData);
      } else if (this.item.finaldose == dosecal) {
        displayData.dose = this.item.finaldose;
        displayData.doseuom = this.doseuomData.find(
          (x) => x.id === this.item.doseuom
        ).displayName;
        displayData.frequency = this.frequencyData.find(
          (x) => x.id === this.item.frequency
        ).displayName;
        displayData.noofdose = this.item.durationDays + " Dose";
        displayData.routeofadministration = this.routeofadministrationData.find(
          (x) => x.id === this.item.routeofadministration
        ).displayName;
        displayData.startdateandtime = this.item.startdateandtime;
        date = this.item.startdateandtime;
        displayData.enddateandtime = date;
        this.gridata.push(displayData);
      }
    }
    this.prepareDataSource();
  }
  selectdoseuom(event) {
    this.item.doseuom = event;
  }

  selectrouteofadministration(event) {
    this.item.routeofadministration = event;
  }
  selectfrequency(event) {
    this.item.frequency = event;
  }
  selecttaper(event) {
    this.item.taper = event;
  }

  selectdoseuomDays(event) {
    this.item.doseuomDays = event;
  }
  selectdurationuom(event) {
    this.item.durationuom = event;
  }
  selectfinaldoseuom(event) {
    this.item.finaldoseuom = event;
  }
  selectdurationuomDays(event) {
    this.item.durationuomDays = event;
  }
  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }

  prepareDataSource() {
    this.tableComponent.bind(
      () =>
        new Promise((resolve, reject) => {
          //filter.perPage = 4;
          resolve(this.gridata);
        })
    );
    this.tableComponent.refresh();
  }
}

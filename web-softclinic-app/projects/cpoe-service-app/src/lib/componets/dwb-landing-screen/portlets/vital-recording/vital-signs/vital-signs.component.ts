import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { ResourceTranslationService } from "pck-general-components";
import { AddVitalComponent } from "../../../../patient-vital-sign-recording-and-reviewing-detail/add-vital/add-vital.component";
import { PatientVitalSignRecordingsComponent } from "../../../../patient-vital-sign-recording-and-reviewing-detail/patient-vital-sign-recordings.component";
import { PatientConsultationSoapNotesService } from "../../../../../../lib/services/patient-consultation-soap-notes-service";
import { MatTabGroup } from "@angular/material/tabs";

@Component({
  selector: "cpoe-vital-signs",
  templateUrl: "./vital-signs.component.html",
  styleUrls: ["./vital-signs.component.scss"],
})
export class VitalSignsComponent implements OnInit {
  selectedTabIndex: number = 1;
  @ViewChild("patientVitalSign", { static: false })
  public PatientVitalSignRecordingsComponent: PatientVitalSignRecordingsComponent;
  @ViewChild("AddVitalComponent", { static: false })
  public AddVitalComponent: AddVitalComponent;
  @ViewChild(MatTabGroup, { static: true }) tabGroup: MatTabGroup;
  vitalSignHeader: string;
  vitalSignListHeader: string;
  @Input() hide: boolean;
  @Output() onCancelClick = new EventEmitter();
  @Output() sendTemplateData = new EventEmitter();
  @Input() vitalsData: any;
  isViewEnable: boolean = false;
  @Input() isFullScreen: boolean;
  sections: any;
  constructor(
    public translationService: ResourceTranslationService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService
  ) { }

  ngOnInit() {
    this.selectedTabIndex = 1;
    this.patientConsultationSoapNotesService.isViewEnableForVisit.subscribe(
      (value) => {
        this.isViewEnable = value;
        if(value === null) {
          this.isViewEnable = false;
          this.selectedTabIndex = 0;
        } else {
          this.isViewEnable = value;
          this.selectedTabIndex = 1;
        }
        if(value === false) {
          this.selectedTabIndex = 0;
        }
      }
    );

    this.vitalSignHeader = this.translationService.translate(
      "DWB.VitalSignHeader"
    );
    this.vitalSignListHeader = this.translationService.translate(
      "DWB.VitalSignListHeader"
    );
    this.patientConsultationSoapNotesService.sectionDataSubject.subscribe(
      (value) => {
        this.sections = value;
      }
    );
  }
  onCloseModelPopup(event) {
    this.onCancelClick.emit(event);
  }

  addVital() {
    this.PatientVitalSignRecordingsComponent.AddVital();
  }

  onSelectItemClick(item) {
    this.sendTemplateData.emit(item);
  }

  onTabChange(event: any) { }
}

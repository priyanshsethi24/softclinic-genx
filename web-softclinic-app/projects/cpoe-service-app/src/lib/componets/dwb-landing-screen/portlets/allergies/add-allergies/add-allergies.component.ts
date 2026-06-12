import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { ResourceTranslationService } from 'pck-general-components';
import { PatientAllergyAddComponent } from '../../../../Patient-Allergy/patient-allergy-add/patient-allergy-add.component';
import { PatientConsultationSoapNotesService } from '../../../../../../lib/services/patient-consultation-soap-notes-service';


@Component({
  selector: 'cpoe-add-allergies',
  templateUrl: './add-allergies.component.html',
  styleUrls: ['./add-allergies.component.scss']
})
export class AddAllergiesComponent implements OnInit, OnChanges {
  @ViewChild('AllergiesAddComponent', { static: false })
  public AllergiesAddComponent: PatientAllergyAddComponent;
  assesmentPlanHeader: string;
  assesmentPlanListHeader: string;
  @Input() hide: boolean;
  @Input() latestItem: any;
  @Output() sendTemplateData = new EventEmitter();
  sections: any;
  isViewEnable: boolean = false;
  @Output() onCancelClick = new EventEmitter();
  constructor(public translationService: ResourceTranslationService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService) { }

  ngOnInit() {
    this.patientConsultationSoapNotesService.isViewEnableForVisit.subscribe((value) => {
      this.isViewEnable = value;
      if(value === null) {
        this.isViewEnable = false;
      } else {
        this.isViewEnable = value;
      }
    });
    this.assesmentPlanHeader = this.translationService.translate("DWB.AllergyPlanHeader");
    this.assesmentPlanListHeader = this.translationService.translate("DWB.AllergyListHeader");

    this.patientConsultationSoapNotesService.sectionDataSubject.subscribe(value => {
      this.sections = value;
    })

  }
  ngOnChanges(): void {
    console.log("got this.latestItem : " + this.latestItem)
  }
  onCloseClick(event) {
    this.hide = false;
    if(event && event.portletName) {
      this.onCancelClick.emit(event);
    } else
      this.onCancelClick.emit("allergy");
  }
  onCancel() {
    this.onCancelClick.emit();
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
  }
  onSelectItemClick(item) {
    this.sendTemplateData.emit(item);
  }

}

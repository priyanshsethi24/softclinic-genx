import { Component, ElementRef, EventEmitter, Input, IterableDiffers, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { PatientAllergyModel } from '../../../../models/patient-allergy-model';
import { CommonDropdownModel, InlineEditableTableComponent, ResourceTranslationService, CommonMethod, Filter } from 'pck-general-components';
import { AllergenService } from '../../../../services/allergen-service';
import { AllegrycategoryServices } from '../../../../services/allergycategory-service';
import { PatientAllergyService } from '../../../../services/patient-allergy-service';
import { ReactionmasterService } from '../../../../services/reactionmaster-service';
import { SeverityService } from '../../../../services/severity.service';
import { SharedService } from '../../../../services/shared.service';
import { PatientVitalSignRecordingAndReviewingService } from '../../../../services/patient-vital-sign-recording-and-reviewing-service';
import { PatientAllergyAddComponent } from '../../../Patient-Allergy/patient-allergy-add/patient-allergy-add.component';


@Component({
  selector: 'cpoe-allergies',
  templateUrl: './allergies.component.html',
  styleUrls: ['./allergies.component.scss']
})
export class AllergiesComponent implements OnInit, OnChanges {
  @ViewChild('allergie', { static: false }) allergie: InlineEditableTableComponent;
  @ViewChild('PatientAllergyAddComponent', { static: false })
  public PatientAllergyAddComponent: PatientAllergyAddComponent;

  @Input() item: any;
  @Input() data: any = [];
  @Input() cancelBtn: boolean = false;
  @Output() onCancelClick = new EventEmitter();
  @ViewChild("content", { static: true }) content: ElementRef;
  @Output() OnSelectClick = new EventEmitter();
  filter = new Filter();

  hidePopup: boolean = false;
  modalReference: NgbModalRef;
  closeResult: string;
  hideTxt: boolean = true;
  selectedPatientId: string = '';
  selectedPatientName: string = '';
  allergyCategorylist: CommonDropdownModel[] = [];
  allergyData: CommonDropdownModel[] = [];
  severitylist: CommonDropdownModel[] = [];
  reactionDataList: CommonDropdownModel[] = [];
  reactionData: CommonDropdownModel[] = [];
  patientId: string;
  visitNumberId: string;
  appointmentId: string;
  visitTypeId: string;

  constructor(public modalService: NgbModal,
    public sharedservice: SharedService,
    public translationService: ResourceTranslationService,
    private allegrycategoryServices: AllegrycategoryServices,
    private severityService: SeverityService,
    private allergenService: AllergenService,
    private reactionmasterService: ReactionmasterService,
    public common: CommonMethod,
    public patientVitalSignRecordingAndReviewingService: PatientVitalSignRecordingAndReviewingService) {
  }

  ngOnInit() {
    this.patientId = this.patientVitalSignRecordingAndReviewingService.patientId;
    this.visitNumberId = this.patientVitalSignRecordingAndReviewingService.visitNumberId;
    this.appointmentId = this.patientVitalSignRecordingAndReviewingService.appointmentId;
    this.visitTypeId = this.patientVitalSignRecordingAndReviewingService.visitTypeId;

    this.bindcompo();
  }
  openfunction() {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  private getDismissReason(reason: any): string {
    if(reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if(reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }

  public openContent(content, event) {
    this.hidePopup = event;
    if(!event) {
      this.modalReference.close();
    }
    else {
      this.modalReference = this.modalService.open(content, {
        size: "xl",
        windowClass: 'modal-holder', centered: true
      });
      this.modalReference.result.then(() => {
        event = false;
        this.hidePopup = false; console.log('When user closes');
      }, () => {
      });
    }
  }
  public hideTextArea() {
    if(this.hideTxt) {
      this.hideTxt = false;
    }
    else
      this.hideTxt = true;
  }
  public bindcompo() {
    this.allergie.bind(() =>
      new Promise((resolve) => {
        this.BindMasterData().then(() => {
          this.data.forEach((element: PatientAllergyModel) => {
            const allergen = this.allergyCategorylist.find(x => x.id == element.allergyCategory);
            if(allergen) {
              element.allergyCategoryName = allergen.displayName
            }
            const allergenName = this.allergyData.find(x => x.id == element.allergen);
            if(allergenName) {
              element.allergenName = allergenName.displayName
            }
            const reactionData = this.reactionData.find(x => x.id == element.reactions);
            if(reactionData) {
              element.reactionsName = reactionData.displayName
            }

            const severitylist = this.severitylist.find(x => x.id == element.severity);
            if(severitylist) {
              element.severityName = severitylist.displayName
            }
          });

        });
        resolve(this.data);
      })
    );
    this.allergie.refresh();
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.severityService.fetchOdata("", ""),
        this.allegrycategoryServices.fetchOdata("", ""),
        this.allergenService.fetchOdata("", ""),
        this.reactionmasterService.fetchOdata("", ""),
      ]).then(function (response: any) {
        current.severitylist = response[0].value;
        current.allergyCategorylist = response[1].value;
        current.allergyData = response[2].value;
        current.reactionData = response[3].value;
        resolve();
      });
    });
  }
  ngOnChanges(changes: SimpleChanges) {
    console.log("change evenet  " + changes.data.currentValue + "<br>");
    console.log("change evenet old value  " + changes.data.previousValue);
  }
  OnCancelClick(event) {
    this.modalReference.close();
    this.sharedservice.getAllergiesPatientIdVisitNumber(this.filter, this.patientId, this.appointmentId, "").then((response: any) => {
      this.data = [];
      this.data = response;
      this.bindcompo();
    })
  }
  onCancel(event) {
    this.onCancelClick.emit(event);
  }

  OnDivClick() {
    this.OnSelectClick.emit();
  }
}
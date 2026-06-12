import { DatePipe } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ro } from 'date-fns/locale';
import moment from 'moment';
import { RejectedResponse } from 'pck-api';
import { CommonDropdownModel, CommonMethod, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { RequisitionsModel } from '../../../models/requisitions-model';
import { ContainerTypeService } from '../../../services/container-type-service';
import { RequisitionsEntryService } from '../../../services/requisitions-entry-service';
import { SharedService } from '../../../services/shared.service';
import { SpecimenRemarksService } from '../../../services/specimen-remarks-service';
import { SpecimenService } from '../../../services/specimen-service';

@Component({
  selector: 'lab-sample-receive-acceptance',
  templateUrl: './sample-receive-acceptance.component.html',
  styleUrls: ['./sample-receive-acceptance.component.scss']
})
export class SampleReceiveAcceptanceComponent implements OnInit {
  @ViewChild('sampleReceiveAcceptance', { static: true })
  public sampleReceiveAcceptance: InlineEditableTableComponent;
  @Output() closeModal = new EventEmitter<any>();
  @Input() item: any;
  @Input() routeid: string;
  @Input() samplePatientid: string;
  @Input() submitted: boolean;
  sampleRecieveAcceptanceItem: RequisitionsModel = new RequisitionsModel();
  public data: any[] = [];
  sampleCollectionInvestigationList: any;
  containerTypeData: CommonDropdownModel[] = [];
  uomData: CommonDropdownModel[] = [];
  specimenSampleData: CommonDropdownModel[] = [];
  rejectionData: CommonDropdownModel[] = [];
  patientList: any;
  departmentData: CommonDropdownModel[] = [];
  facilityData: CommonDropdownModel[] = [];
  clinicData: CommonDropdownModel[] = [];
  ganderdata: CommonDropdownModel[];
  specimenList: any = [];
  hideSave: boolean = false;
  currentdate: any;
  accepttdate: any;
  isSampleRecieved: boolean = true;
  isRevChecked: boolean = false;
  fGroup = new FormGroup({});
  sampleNumber: string;
  isLabConfigBasic: boolean = true;
  constructor(private sharedservice: SharedService,
    private formValidationService: FormValidationService,
    private containerTypeService: ContainerTypeService,
    public specimenService: SpecimenService,
    public specimenRemarksService: SpecimenRemarksService,
    public translationService: ResourceTranslationService,
    private requisitionsEntryService: RequisitionsEntryService,
    public datepipe: DatePipe,
    public common: CommonMethod,
    private router: Router,
    private activatedRoute: ActivatedRoute) { }

  ngOnInit(): void {
    //this.item = this.requisitionsEntryService.itemlabresultentry;
    this.isLabConfigBasic = this.common.getTokenValue("LabConf") === "BASIC";
    this.activatedRoute.params.subscribe((params) => {
      var id = params["id"];
      this.sampleNumber = params["SampleNumber"];
      if(id) {
        this.requisitionsEntryService.getrequisitionentry(id).then((response) => {
          this.EditMasterData(response.patientId).then(() => {
            const patientName = this.patientList.find(
              (x) => x.id === response.patientId
            );
            if(patientName) {
              response.name = patientName.displayName;
              response.code = patientName.code;
              const genderId = this.ganderdata.find((x) => x.id === patientName.gender)
              if(genderId) {
                response.gender = genderId.displayName;
              } else {
                response.gender = ""
              }
              if(patientName.dob) {
                response.AgeCalculate = this.common.CalculateAgeGender(patientName.dob, response.gender);
              }
            }
            const facility = this.facilityData.find(
              (x) => x.id === response.facilityId
            );
            if(facility) {
              if (facility.displayName)
                response.facilityName = facility.displayName;
              else
                response.facilityName = facility.name;
            } else {
              response.facilityName = "";
            }
            if(response.departmentId != '00000000-0000-0000-0000-000000000000') {
              const department = this.departmentData.find(
                (x) => x.id === response.departmentId
              );
              if(department) {
                if (department.displayName)
                  response.departmentName = department.displayName;
                else
                  response.departmentName = department.name;
              } else {
                response.departmentName = "";
              }
            }
            if(response.clinicId != '00000000-0000-0000-0000-000000000000') {
              const clinic = this.clinicData.find(
                (x) => x.id === response.clinicId
              );
              if(clinic) {
                if (clinic.displayName)
                  response.clinicName = clinic.displayName;
                else
                  response.clinicName = clinic.name;
              } else {
                response.clinicName = "";
              }
            }
            this.item = response;
          }).then(() => {
            this.sampleRecieveAcceptanceItem = response;
            this.specimenList = this.sampleRecieveAcceptanceItem.specimenDetails;
            if(!this.isLabConfigBasic) {
              let specimenIds = this.sampleRecieveAcceptanceItem.requisitionorderEntryDtl.filter(x => x.code === this.sampleNumber).map(x => x.specimenId);
              this.specimenList = this.sampleRecieveAcceptanceItem.specimenDetails.filter(x => specimenIds.includes(x.specimen));
            }
            this.bindcompo();
          });
        });
      }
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
        this.sharedservice.getClinicList("", "")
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

  public bindcompo() {
    this.sampleReceiveAcceptance.bind(() =>
      new Promise((resolve, reject) => {
        var invIds = this.data.map(x => x.investigationId);
        this.BindSampleCollectionMasterData(invIds)
          .then(() => {
            if(this.specimenList.length > 0) {
              this.specimenList.forEach(elementSpecimenDetails => {
                if (this.uomData.length > 0) {
                  var uomName = this.uomData.find(x => x.id === elementSpecimenDetails.uom);
                  elementSpecimenDetails.uomName = uomName ? uomName.name : "";
                }
                if(this.specimenSampleData.length > 0) {
                  var sampleName = this.specimenSampleData.find(x => x.id === elementSpecimenDetails.specimen);
                  elementSpecimenDetails.sampleName = sampleName ? sampleName.name : "";
                }
                if(this.containerTypeData.length > 0) {
                  var containerTypeName = this.containerTypeData.find(x => x.id === elementSpecimenDetails.containerType);
                  elementSpecimenDetails.containerTypeName = containerTypeName ? containerTypeName.name : "";
                }
                elementSpecimenDetails.recieivedDisplayDateTime = this.datepipe.transform(new Date(elementSpecimenDetails.recieivedDateTime), this.common.dateTimepipeFormat);
                elementSpecimenDetails.acceptedDisplayDateTime = this.datepipe.transform(new Date(elementSpecimenDetails.acceptedDateTime), this.common.dateTimepipeFormat);
                if(elementSpecimenDetails.labSection === '00000000-0000-0000-0000-000000000000') {
                  elementSpecimenDetails.labSectionName = "";
                }
                if(elementSpecimenDetails.acceptedDateTime === '0001-01-01T00:00:00') {
                  elementSpecimenDetails.acceptedDisplayDateTime = "";
                }
                if(elementSpecimenDetails.recieivedDateTime === '0001-01-01T00:00:00') {
                  elementSpecimenDetails.recieivedDisplayDateTime = "";
                }
              });
            }
            if(!this.isLabConfigBasic) {
              if(this.specimenList.length > 0) {
                var sampleResult = 1;
                this.specimenList.forEach((element, index) => {
                  element.sampleNumber = this.sampleNumber;
                  element.srNo = sampleResult;
                  sampleResult++;
                });
              }
            }
            else {
              if(this.specimenList.length > 0) {
                var sampleResult = 1;
                this.specimenList.forEach((element, index) => {
                  element.sampleNumber = this.item.sampleNumber;
                  element.srNo = sampleResult;
                  sampleResult++;
                });
              }
            }
            resolve(this.specimenList);
          })
          .catch((reason) => {
            reject(reason);
          });
      })
    );
    this.sampleReceiveAcceptance.refresh();
  }
  onRowEdit(event) {
  }
  returnFunction(event: any, row) {
    row.recieivedDateTime = moment(new Date()).utc(true);
    this.currentdate = this.datepipe.transform(new Date(), this.common.dateTimepipeFormat);
    if ((event.target as HTMLInputElement).checked == true) {
      row.recieived = true;
      row.isSampleRecieved = true;
      row.recieivedDisplayDateTime = this.currentdate;
      row.collectRejection = false;
    } else {
      row.recieived = false;
      row.isSampleRecieved = false;
      row.recieivedDisplayDateTime = '';
      row.collectRejection = true;
    }
    return false;
  }

  acceptFunction(event: any, row) {
    row.acceptedDateTime = moment(new Date()).utc(true);
    this.accepttdate = this.datepipe.transform(new Date(), this.common.dateTimepipeFormat);
    if ((event.target as HTMLInputElement).checked == true) {
      row.accepted = true;
      row.acceptedDisplayDateTime = this.accepttdate;
      row.collectRejection = true;
      row.isRevChecked = true;
      row.isSampleRecieved = true;
    } else {
      row.accepted = false;
      row.acceptedDisplayDateTime = '';
      row.collectRejection = false;
      row.isRevChecked = false;
      row.isSampleRecieved = false;
    }
    return false;
  }

  rejectFunction(event: any, row) {
    if ((event.target as HTMLInputElement).checked == true) {
      row.isSampleRecieved = false;
      row.isRevChecked = true;
      row.recollectRejection = true;
    } else {
      row.isSampleRecieved = true;
      row.isRevChecked = false;
      row.reasonForRejectionId = "00000000-0000-0000-0000-000000000000";
      row.recollectRejection = false;
    }
    return false;
  }

  private BindSampleCollectionMasterData(invIds): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any[]>([
        this.sharedservice.getAllInvestigationListDistinct(invIds),
        this.containerTypeService.fetchOdata("", ""),
        this.sharedservice.getPreparationTimeUOMList("uomTypeId eq 'LABORATORYUOM'", ""),
        this.specimenService.fetchOdata("", ""),
        this.specimenRemarksService.fetchOdata("", "")
      ]).then(function (response: any) {
        current.sampleCollectionInvestigationList = response[0];
        current.containerTypeData = response[1].value;
        current.uomData = response[2].value;
        current.specimenSampleData = response[3].value;
        current.rejectionData = response[4].value;
        resolve();
      });
    });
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
    //this.router.navigate(["laboratory/dashboard"]);
    let labConfig = this.common.getTokenValue("LabConf");
    if(labConfig && labConfig == "BASIC") {
      this.router.navigate(["laboratory/labrequisitions"]);
    }
    else {
      this.router.navigate(["laboratory/dashboard"]);
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    if(this.isLabConfigBasic) {
      this.sampleRecieveAcceptanceItem.specimenDetails = this.specimenList;
    } else {
      this.sampleRecieveAcceptanceItem.specimenDetailsForStatusUpdate = this.specimenList;
      this.sampleRecieveAcceptanceItem.specimenDetails.forEach(element => {
        const found = this.specimenList.find(x => x.id === element.id);
        if(found) {
          element = found;
        }
      });
    }
    if(this.sampleRecieveAcceptanceItem.id) {
      this.requisitionsEntryService.update(this.sampleRecieveAcceptanceItem).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.fGroup, rejected);
        }
      );
    }
  }
  getReasonForReejction(id: string) {
    if(id) {
      return this.rejectionData.find(x => x.id === id).displayName;
    }
  }

}
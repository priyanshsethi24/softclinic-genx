import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonMethod, Filter } from 'pck-general-components';
import { SharedService } from '../../../../services/shared.service';
import { SoapnotechiefcomplaintsService } from '../../../../services/soapnotechiefcomplaints.service';
import { DiagnosisService } from '../../../../services/Diagnosis-service';
import { DatePipe } from '@angular/common';
import { SoapnotestamplateService } from './../../../../services/soapnotestamplate-service';
import { PatientChiefComplaintsComponent } from '../../portlets/patient-chief-complaints/patient-chief-complaints.component';
import { ProblemDetailService } from '../../../../services/problem-detail-service';
import { DiagnosisDetailService } from '../../../../services/diagnosis-detail-service';
import { PatientorderService } from '../../../../services/patientorder-service';

@Component({
  selector: 'cpoe-load-previousv-vsit-data',
  templateUrl: './load-previousv-vsit-data.component.html',
  styleUrls: ['./load-previousv-vsit-data.component.scss']
})
export class LoadPreviousvVsitDataComponent implements OnInit {
  @ViewChild('PatientChiefComplaints', { static: true })
  public PatientChiefComplaintsComponent: PatientChiefComplaintsComponent;

  filter = new Filter();

  patientId: any;
  appointmentId: any;
  visitType: any;
  visitNumberId: any;
  isDoctorId: any;

  ChiefComplaintslist: any;
  durationData: any;
  onsetNumber: any;
  crNo: any;
  isSummury: any;


  @HostListener('click')
  clickHandler() {
    this.bindSoapChiefComplains();
    this.ProblemDetailRecording();
    this.DiagnosisDetailRecording();
    this.BindOrderMaster();
  }

  constructor(private activatedRoute: ActivatedRoute,
    public soapnotestamplateService: SoapnotestamplateService,
    public soapnotechiefcomplaintsService: SoapnotechiefcomplaintsService,
    public diagnosisService: DiagnosisService,
    public datepipe: DatePipe,
    public sharedservice: SharedService,
    public commonmethod: CommonMethod,
    private router: Router,
    private patientorderService: PatientorderService,
    public diagnosisDetailRecordingservice: DiagnosisDetailService,
    public problemDetailRecordingservice: ProblemDetailService,
  ) {
  }

  ngOnInit(): void {
    this.activatedRoute.params.subscribe((params) => {
      this.patientId = params["patientId"];
      if(this.patientId) {
        this.appointmentId = params["appId"];
        this.visitNumberId = params["visitNumberId"];
        this.isDoctorId = params["doctorId"];
        this.visitType = params['type'];
        this.crNo = params['crNo'];
        this.isSummury = params['isSummury'];
      }
    })
  }

  // LoadPreviousVisit() {
  //   this.count++
  //   if(this.count === 0) {
  //     this.isDisabled = false;
  //   } else if(this.count === 1) {
  //     this.bindSoapChiefComplains();
  //     this.ProblemDetailRecording();
  //     this.DiagnosisDetailRecording();
  //     this.BindOrderMaster();
  //     this.isDisabled = true;
  //   } else {
  //     this.isDisabled = true;
  //   }
  // }


  BindOrderMaster() {
    this.sharedservice.getPreviousOrderMaster
      (this.filter, this.patientId, this.appointmentId, "")
      .then((orderMasterResponse: any) => {
        if(orderMasterResponse.body) {
          for(let index = 0; index < orderMasterResponse.body.length; index++) {
            const element = orderMasterResponse.body[index];
            element.id = "00000000-0000-0000-0000-000000000000"
            element.visitNumberId = this.visitNumberId;
            element.appointmentId = this.appointmentId;
            element.PatientId = this.patientId;
            element.orderdetails.forEach(element => {
              element.id = "00000000-0000-0000-0000-000000000000";
              element.moduleId = element.moduleId;
              element.orderId = "00000000-0000-0000-0000-000000000000";
              element.otherDetail = element.otherDetail;
              element.srNo = element.srNo;
              element.taperingDose = element.taperingDose;
            });
            this.patientorderService.create(element).then(
              (response) => {
                console.warn(response)
              })
            this.refreshComponent();
          }
        } else {

        }
      })
  }

  bindSoapChiefComplains(): Promise<void> {
    return new Promise((resolve, reject) => {
      if(this.patientId != "00000000-0000-0000-0000-000000000000" && this.patientId != undefined || this.appointmentId != "00000000-0000-0000-0000-000000000000" && this.appointmentId != undefined) {
        this.sharedservice.getPreviousSoapNoteChiefComplain(this.filter, this.patientId, this.appointmentId, "")
          .then((response: any) => {
            if(response.body.length > 0) {
              for(let index = 0; index < response.body.length; index++) {
                const element = response.body[index];
                element.id = "00000000-0000-0000-0000-000000000000"
                element.visitNumberId = this.visitNumberId;
                element.appointmentId = this.appointmentId;
                element.PatientId = this.patientId;
                this.soapnotechiefcomplaintsService.create(element).then(
                  () => {
                    console.log("save")
                  })
                this.refreshComponent();
              }

              resolve(response.body);
            } else {
              resolve(response.body);
            }
          })
      }
    });

  }


  ProblemDetailRecording() {
    this.sharedservice.getPreviousProblemDetailRecording
      (this.filter, this.patientId, this.appointmentId, "")
      .then((response: any) => {
        if(response.body.length > 0) {
          for(let index = 0; index < response.body.length; index++) {
            const element = response.body[index];
            element.id = "00000000-0000-0000-0000-000000000000"
            element.visitNumberId = this.visitNumberId;
            element.appointmentId = this.appointmentId;
            element.PatientId = this.patientId;
            element.moduleName = element.moduleName;
            this.problemDetailRecordingservice.create(element).then(
              () => {
                console.log("save")
              })
            this.refreshComponent();
          }
        }

      })
  }

  DiagnosisDetailRecording() {
    this.sharedservice.getPreviousDiagnosisDetailRecording
      (this.filter, this.patientId, this.appointmentId, "")
      .then((response: any) => {
        if(response.body.length > 0) {
          for(let index = 0; index < response.body.length; index++) {
            const element = response.body[index];
            element.id = "00000000-0000-0000-0000-000000000000"
            element.visitNumberId = this.visitNumberId;
            element.appointmentId = this.appointmentId;
            element.PatientId = this.patientId;
            this.diagnosisDetailRecordingservice.create(element).then(
              () => {
                console.log("save")
              })
            this.refreshComponent();
          }
        }

      })
  }

  refreshComponent() {
    this.router.navigateByUrl('/cpoe/patient-soap-notes', { skipLocationChange: true }).then(() => {
      this.router.navigate(["/cpoe/patient-soap-notes", this.appointmentId, this.patientId, this.crNo, this.visitNumberId, this.isSummury, this.isDoctorId, this.visitType]); // navigate to same route
    });
  }

}

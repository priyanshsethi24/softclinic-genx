import { DatePipe } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { RejectedResponse } from 'pck-api';
import { CommonDropdownModel, CommonMethod, FormValidationService, ResourceTranslationService, TableActionColumn, TableComponent, Filter } from 'pck-general-components';
import { debounce } from 'rxjs/operators';
import { AppointmentdetailModel } from '../../models/appointmentdetail-model';
import { DiagnosisdetailModel } from '../../models/diagnosisdetail-model';
import { DiagnosisproblemModel } from '../../models/diagnosisproblem-model';
import { ProblemdetailModel } from '../../models/problemdetail-model';
import { DiagnosisDetailService } from '../../services/diagnosis-detail-service';
import { DiagnosisService } from '../../services/Diagnosis-service';
import { DiagnosisproblemrecordingService } from '../../services/diagnosisproblemrecording-service';
import { PatientorderService } from '../../services/patientorder-service';
import { ProblemDetailService } from '../../services/problem-detail-service';
import { SharedService } from '../../services/shared.service';
import { DiagnosisDetailComponent } from '../diagnosis/diagnosis-detail.component';
import { DiagnosisDetailRecordingTableComponent } from './diagnosis-detail-recording-table/diagnosis-detail-recording-table.component';
import { DiagnosisDetailRecordingComponent } from './diagnosis-detail-recording/diagnosis-detail-recording.component';
import { ProblemDetailRecordingTableComponent } from './problem-detail-recording-table/problem-detail-recording-table.component';
import { ProblemDetailRecordingComponent } from './problem-detail-recording/problem-detail-recording.component';
import { PatientregistrationService, PatientinfoSearchComponent } from 'patient-service-app';
import { PatientVitalSignRecordingAndReviewingService } from '../../services/patient-vital-sign-recording-and-reviewing-service';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
@Component({
  selector: 'cpoe-diagnosisproblemrecording',
  templateUrl: './diagnosisproblemrecording.component.html',
  styleUrls: ['./diagnosisproblemrecording.component.scss']
})
export class DiagnosisproblemrecordingComponent implements OnInit {
  faPlus = faPlus;
  @ViewChild("diagnosisdetailcontent", { static: true }) diagnosisdetailcontent: ElementRef;
  @ViewChild("problemdetailcontent", { static: true }) problemdetailcontent: ElementRef;

  @ViewChild(DiagnosisDetailRecordingComponent, { static: false })
  itemDiagnosisDetailData: DiagnosisDetailRecordingComponent;

  @ViewChild("itemProblemDetail", { static: false })
  itemProblemDetail: ProblemDetailRecordingComponent;

  ngbModalOptions: NgbModalOptions = {
    size: "lg"
  };
  @ViewChild('diagnosisDetailTableComponent', { static: false })
  diagnosisDetailTableComponent: DiagnosisDetailRecordingTableComponent;
  @ViewChild('problemDetailRecordingTableComponent', { static: false })
  problemDetailRecordingTableComponent: ProblemDetailRecordingTableComponent;
  @ViewChild('patientInfoComponent', { static: false })
  public patientInfoComponent: PatientinfoSearchComponent;
  // @ViewChild('DiagnosislistTable', { static: true })
  // public DiagnosistableComponent: TableComponent;
  item: DiagnosisproblemModel = new DiagnosisproblemModel();
  itemDiaDetails: DiagnosisdetailModel = new DiagnosisdetailModel();
  itemProblemdetailModels: ProblemdetailModel = new ProblemdetailModel();
  itemDiaDetail: DiagnosisdetailModel[] = [];
  itemProDetail: ProblemdetailModel[] = [];
  saveItem: DiagnosisproblemModel;
  itemDiagnosisdetailModel: DiagnosisdetailModel[] = [];
  itemProblemdetailModel: ProblemdetailModel[] = [];
  appointmentListDataByPatient: AppointmentdetailModel[] = [];
  consultingdoctorData: CommonDropdownModel[] = [];
  displayData: CommonDropdownModel[] = [];

  text: string = "CPOE";
  submitted = false;
  HasMasterDataAlreadyFetched: boolean = false;
  showAdd: boolean = true;
  public noproblemselected = true;
  diagnosisdata: any = [];
  problemdata: any = [];

  public patientInfoDisabled: boolean = false;
  public visitNumberId: string = "";
  public appointmentId: string;

  formGroup = new FormGroup({
    Display: new FormControl(null),
    Display2: new FormControl(null)
  });
  patientid: string;
  checkedit: boolean = false;
  checkedit2: boolean = false;
  disableDisplay: boolean = true;
  checkresolve: boolean = false;
  checkresolve2: boolean = false;
  filter = new Filter();
  constructor(private sharedservice: SharedService,
    public datepipe: DatePipe,
    public modalService: NgbModal,
    public diagnosisService: DiagnosisService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private diagnosisproblemService: DiagnosisproblemrecordingService,
    private router: Router,
    private route: ActivatedRoute,
    public diagnosisdetailrecordingservice: DiagnosisDetailService,
    public problemdetailrecordingservice: ProblemDetailService,
    private patientVitalSignRecordingAndReviewingService: PatientVitalSignRecordingAndReviewingService,
    public common: CommonMethod) { }

  ngOnInit() {
    this.sharedservice.fetch_Enum_From_CPOEService("DisplayPattern").then((response) => {
      this.displayData = response;
    });

    if(this.item.chronicProblem == true) {
      this.item.chronicProblem = true;
    }
    else {
      this.item.chronicProblem = false;
    }
    //this.prepareDataSource();

    this.route.params.subscribe((params) => {
      // var id = params["patientId"];
      var pid = params["patientId"];
      if(pid) {
        // var appid = params["appId"];
        var crNo = params["crNo"];
        this.visitNumberId = params["visitNumberId"];
        this.item.patientId = pid;
        this.item.motherCrNo = crNo;
        this.item.visitNumberId = this.visitNumberId;
        this.patientInfoDisabled = true;
        this.patientInfoComponent.getDataBYCrNo(this.item.motherCrNo);
        this.patientInfoComponent.onVisitNumberchange(this.item);
      }
    });
  }

  onNewRowDiagnosisDetailAddClick(event) {
    this.patientVitalSignRecordingAndReviewingService.patientId = event.patientId;
    this.patientVitalSignRecordingAndReviewingService.visitNumberId = event.visitNumberId;
    this.patientVitalSignRecordingAndReviewingService.appointmentId = event.appointmentId;
    this.diagnosisDetailTableComponent.ngOnInit();
    // this.diagnosisdetailrecordingservice.getDiagnosisDetails(event.patientId, event.visitNumberId, "").then((response) => {
    //   this.diagnosisdata = response;
    //   this.diagnosisDetailTableComponent.item = this.diagnosisdata;
    //   this.diagnosisDetailTableComponent.DiagnosistableComponent.refresh();
    // });
  }
  onNewRowProblemDetailAddClick(event) {
    this.problemdetailrecordingservice.getProblemDetails(this.filter, event.patientId, event.appointmentId, "").then((response) => {
      this.problemdata = response.body;
      this.problemDetailRecordingTableComponent.item = this.problemdata;
      this.problemDetailRecordingTableComponent.ngOnInit();
      this.problemDetailRecordingTableComponent.problemtableComponent.refresh();
    });
  }

  public ondisplaySelection1(id) {
    if(this.item.patientId) {
      this.item.display = id;

      if(this.item.display === 'ALLVISITS') {
        this.diagnosisdetailrecordingservice.getDiagnosisDetails(this.item.patientId, "00000000-0000-0000-0000-000000000000", "").then((response) => {
          this.diagnosisdata = response;
          this.diagnosisDetailTableComponent.item = this.diagnosisdata;
          this.diagnosisDetailTableComponent.ngOnInit();
          this.diagnosisDetailTableComponent.DiagnosistableComponent.refresh();
        });
      }
      else if(this.item.display === "CURRENTVISITS") {
        this.diagnosisdetailrecordingservice.getDiagnosisDetails(this.item.patientId, this.item.appointmentId, "").then((response) => {
          this.diagnosisdata = response;
          this.diagnosisDetailTableComponent.item = this.diagnosisdata;
          this.diagnosisDetailTableComponent.ngOnInit();
          this.diagnosisDetailTableComponent.DiagnosistableComponent.refresh();
        });
      }
      else {
        //var status = "NONACTIVE";
        this.diagnosisdetailrecordingservice.getDiagnosisDetails(this.item.patientId, this.item.appointmentId, "NONACTIVE").then((response) => {
          this.diagnosisdata = response;
          this.diagnosisDetailTableComponent.item = this.diagnosisdata;
          this.diagnosisDetailTableComponent.ngOnInit();
          this.diagnosisDetailTableComponent.DiagnosistableComponent.refresh();
        });
      }
    }
  }
  public ondisplaySelection2(id) {
    if(this.item.patientId) {
      this.item.display2 = id;
      if(this.item.display2 === 'ALLVISITS') {
        this.problemdetailrecordingservice.getProblemDetails(this.filter, this.item.patientId, "", "").then((response) => {
          this.problemdata = response.body;
          this.problemDetailRecordingTableComponent.item = this.problemdata;
          this.problemDetailRecordingTableComponent.ngOnInit();
          this.problemDetailRecordingTableComponent.problemtableComponent.refresh();
        });
      }
      else if(this.item.display2 === "CURRENTVISITS") {
        this.problemdetailrecordingservice.getProblemDetails(this.filter, this.item.patientId, this.item.appointmentId, "").then((response) => {
          this.problemdata = response.body;
          this.problemDetailRecordingTableComponent.item = this.problemdata;
          this.problemDetailRecordingTableComponent.ngOnInit();
          this.problemDetailRecordingTableComponent.problemtableComponent.refresh();
        });
      }
      else {
        this.problemdetailrecordingservice.getProblemDetails(this.filter, this.item.patientId, this.item.appointmentId, "NONACTIVE").then((response) => {
          this.problemdata = response.body;
          this.problemDetailRecordingTableComponent.item = this.problemdata;
          this.problemDetailRecordingTableComponent.ngOnInit();
          this.problemDetailRecordingTableComponent.problemtableComponent.refresh();
        });
      }
    }
  }
  onChronicProblemChange(item) {
    this.item.chronicProblem = !item.chronicProblem;
    if(this.item.chronicProblem == true) {
      this.showAdd = false;
      this.noproblemselected = false;
    }
    else {
      this.showAdd = true;
      this.noproblemselected = true;
    }
  }
  CallBackGetCrNo(event: any) {
  }
  get f() {
    return this.formGroup.controls;
  }

  public openDiagnosisDetail(diagnosisdetailcontent, editrow, resolverow) {
    if ((this.item.visitNumberId == null || this.item.visitNumberId == undefined) || (this.item.visitTypeId == null || this.item.visitTypeId == undefined) || (this.item.patientId == null || this.item.patientId == undefined)) {
      {
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.Patientrecord")
        );
      }
      return;
    }

    if(editrow == undefined) {
      this.checkedit = false;

      this.itemDiaDetail.forEach(element => {
        element.iseditmode = false;
        element.isresolve = false;
        element.isProblem = false;
      });
    } else {

      if(resolverow == undefined) {
        this.checkresolve = false;
        this.checkedit = true;

        if(this.checkedit == true) {
          this.itemDiaDetails = editrow;
          this.itemDiaDetails.iseditmode = true;
        }
        this.checkedit = false;
        this.itemDiaDetail.forEach(element => {
          element.isresolve = false;
        });
        this.checkedit = false;
      } else if(resolverow != undefined) {
        this.checkresolve = true;

        if(this.checkresolve == true) {
          this.itemDiaDetails = resolverow;
          this.itemDiaDetails.isresolve = true;
          this.itemDiaDetails.iseditmode = false;
        }
        this.checkresolve = false;
      }
    }

    const modal = this.modalService.open(diagnosisdetailcontent, this.ngbModalOptions);
    modal.result.then(() => { }, () => {

      if(this.checkedit) {
        this.itemDiaDetails = editrow;
      } else if(this.checkresolve) {
        this.itemDiaDetails = resolverow;
      } else {
        this.itemDiaDetails = new DiagnosisdetailModel();
      }
    });
  }

  public openProblemDetail(problemdetailcontent, editrow, resolverow, isedit?) {
    if ((this.item.visitNumberId == null || this.item.visitNumberId == undefined) || (this.item.visitTypeId == null || this.item.visitTypeId == undefined) || (this.item.patientId == null || this.item.patientId == undefined)) {
      {
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.Patientrecord")
        );
      }
      return;
    }

    if(editrow == undefined) {
      this.checkedit2 = false;

      this.itemProblemdetailModel.forEach(element => {
        element.iseditmode = false;
        element.isresolve = false;
      });
    } else {

      if(resolverow == undefined) {
        this.checkresolve2 = false;
        this.checkedit2 = true;

        if(this.checkedit2 == true) {
          this.itemProblemdetailModels = editrow;
          this.itemProblemdetailModels.iseditmode = true;
        }
        this.checkedit2 = false;
        this.itemProblemdetailModel.forEach(element => {
          element.isresolve = false;
          element.iseditmode = true;
        });
        this.checkedit2 = false;
      } else if(resolverow != undefined) {
        this.checkresolve2 = true;

        if(this.checkresolve2 == true) {
          this.itemProblemdetailModels = resolverow;
          this.itemProblemdetailModels.isresolve = true;
          this.itemProblemdetailModels.iseditmode = false;
        }
        this.checkresolve2 = false;
        if(isedit == true) {
          this.itemProblemdetailModels.isresolve = false;
          this.itemProblemdetailModels.iseditmode = true;
        }

      }
    }

    const modal = this.modalService.open(problemdetailcontent, this.ngbModalOptions);
    modal.result.then(() => { }, () => {

      if(this.checkedit2) {
        this.itemProblemdetailModels = editrow;
      } else if(this.checkresolve2) {
        this.itemProblemdetailModels = resolverow;
      } else {
        this.itemProblemdetailModels = new ProblemdetailModel();
      }
    });
  }

  onDiagnosisDetailEdit(event: any) {
    this.openDiagnosisDetail(this.diagnosisdetailcontent, event, event);
  }

  onProblemDetailEdit(event: any) {
    this.openProblemDetail(this.problemdetailcontent, event, event, true);
  }

  onProblemDetailResolve(event: any) {
    this.openProblemDetail(this.problemdetailcontent, event, event, false);
  }

  public onVisitNumberchange(event) {
    this.disableDisplay = false;
    this.item.display = "CURRENTVISITS"
    var itemDiaDetails = new DiagnosisdetailModel();

    this.patientVitalSignRecordingAndReviewingService.patientId = this.item.patientId;
    this.patientVitalSignRecordingAndReviewingService.visitNumberId = this.item.visitNumberId;
    this.patientVitalSignRecordingAndReviewingService.appointmentId = this.item.appointmentId;
    itemDiaDetails = event;
    itemDiaDetails.statusDisplay = "";
    this.diagnosisDetailTableComponent.latestItem = itemDiaDetails;
    this.diagnosisDetailTableComponent.ngOnInit();
    // this.diagnosisdetailrecordingservice.getDiagnosisDetails(this.item.patientId, this.item.visitNumberId, "").then((response) => {
    //   this.diagnosisdata = response;
    //   this.diagnosisDetailTableComponent.item = this.diagnosisdata;
    //   this.diagnosisDetailTableComponent.ngOnInit();
    //   this.diagnosisDetailTableComponent.DiagnosistableComponent.refresh();
    // });

    this.item.display2 = "CURRENTVISITS"
    this.problemdetailrecordingservice.getProblemDetails(this.filter, this.item.patientId, this.item.appointmentId, "").then((response) => {
      this.problemdata = response.body;
      this.problemDetailRecordingTableComponent.item = this.problemdata;
      this.problemDetailRecordingTableComponent.ngOnInit();
      //this.problemDetailRecordingTableComponent.problemtableComponent.refresh();
    });

    this.appointmentListDataByPatient.forEach((element: AppointmentdetailModel) => {
      if(event.visitNumberId == element.visitNumberId) {
        this.item.doctorId = element.doctorId;
        this.item.facilityId = element.facilityId;
        this.item.appointmentId = element.id;
        this.item.code = element.CrNo;
        this.item.appointmentDate = this.datepipe.transform(element.appointmentDate, this.common.datepipeFormat);
      }
    });
  }

  CallBackPatientInfo(event) {
    this.item = event;
  }

  backToDashboard() {
    if(this.patientInfoDisabled) {
      this.router.navigate(["/cpoe/dwb-list"]);
    }
    else {
      this.router.navigate(["dashboard"]);
    }
  }

}

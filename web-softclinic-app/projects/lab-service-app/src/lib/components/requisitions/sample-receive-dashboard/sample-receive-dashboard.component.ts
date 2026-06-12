import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { PatientInfo, PatientinfoSearchComponent } from 'patient-service-app';
import { CommonDropdownModel, CommonMethod, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { SearchModel } from '../../../models/requisitions-model';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'lab-sample-receive-dashboard',
  templateUrl: './sample-receive-dashboard.component.html',
  styleUrls: ['./sample-receive-dashboard.component.css']
})
export class SampleReceiveDashboardComponent implements OnInit {

  @ViewChild('hospitall') public hospitalComponent: MatSelectComponent;
  @ViewChild('visitType') public visittypecomponent: MatSelectComponent;
  @ViewChild('patientInfoComponent', { static: true })
  public patientInfoComponent: PatientinfoSearchComponent;
  patientInfo: PatientInfo = new PatientInfo();

  VisitTypeData: CommonDropdownModel[] = [];
  RequisitionStatus: CommonDropdownModel[] = [];
  rejectionData: CommonDropdownModel[] = [];
  itemSearch: SearchModel = new SearchModel();
  frmdt: string;
  todt: string;
  fid: string;
  pid: string;
  crNumber: string;
  text: string = "Lab-POS";

  formGroup = new FormGroup({
    facilityId: new FormControl(null),
    fromDate: new FormControl(null),
    toDate: new FormControl(null),
    VisitType: new FormControl(null),
    RequisitionStatus: new FormControl(null),
    crNumberdata: new FormControl(null)
  });

  constructor(
    private router: Router,
    public common: CommonMethod,
    public translationService: ResourceTranslationService,
    private sharedservice: SharedService,
    private datePipe: DatePipe,
    private formValidationService: FormValidationService) { }

  ngOnInit(): void {
    this.sharedservice.getFacilityListn("", "").then((response: any) => {
      this.hospitalComponent.setDataSource(response.value);
    });
    this.sharedservice.fetch_Enum_Item("VisitTypeList").then((response: any) => {
      this.visittypecomponent.setDataSource(response);
    });
    this.sharedservice.fetch_Enum_Item("RequisitionStatus").then((response: any) => {
      this.RequisitionStatus = response;
    });
    //this.prepareDataSource();


    /*if(!this.routeid) {
      this.item = new RequisitionsModel();
    }*/
    this.itemSearch.fromDate = new Date();
    this.itemSearch.toDate = new Date();
  }

  onFacilitySelection(event) {
    this.itemSearch.facilityId = event;
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === 'FromDate')
      this.itemSearch.fromDate = datevalue;
    else if(fieldName === 'ToDate') {
      this.itemSearch.toDate = datevalue;
    }
  }

  visitTypeChangeHandler(field: any) {
    this.itemSearch.visitType = field;
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey) {
      switch (event.code) {
        case 'KeyS':
          event.preventDefault();
          this.searchPatientSample(this.itemSearch);
          break;
        case 'KeyX':
          event.preventDefault();
          this.clear();
          break;
        case 'KeyF':
          event.preventDefault();
          event.stopPropagation();
          const searchInput = document.querySelector('input[placeholder*="Search"], input[placeholder*="search"], input.form-control, input[type="search"]') as HTMLInputElement;
          if (searchInput) {
            searchInput.focus();
            searchInput.select();
          }
          break;
      }
    }
  }

  searchPatientSample(event) {
  }

  requisitionStatusChangeHandler(field: any) {
    this.itemSearch.requisitionStatus = field;
  }

  CallBackPatientInfo(event) {
    //this.patientId = event.patientId;
  }

  clear() {
    var clearText = this.translationService.translate("Common.AreYouSureYouWantToClear");
    Swal.fire({
      title: 'Warning',
      text: clearText,
      icon: 'question',
      cancelButtonText: "<label>Cancel</label>",
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: "Ok",
    }).then((result) => {
      if(result.value) {
        this.clearAll();
      }
    });
  }

  clearAll() {
    this.itemSearch = new SearchModel();
    this.fid = '';
    this.todt = '';
    this.frmdt = '';
    this.pid = '';
    //this.reCertified = "";
    //this.reEntered = "";
    //this.tableComponent.refresh();
  }

  clearSelection(args) {
    if(args === "clearCard") {
      //this.patientInfo = new PatientInfo();
    }
  }

  onRowEdit(event) {
  }
  returnFunction(event: any, row) {
    /*row.recieivedDateTime = moment.utc(new Date()).local().format();
    this.currentdate = this.datepipe.transform(new Date(), this.common.dateTimepipeFormat);
    if ((event.target as HTMLInputElement).checked == true) {
      row.recieived = true;
      row.isSampleRecieved = true;
      row.recieivedDisplayDateTime = this.currentdate;
      row.collectRejection = true;
      row.reasonForRejectionId = false;

    } else {
      row.recieived = false;
      row.isSampleRecieved = false;
      row.recieivedDisplayDateTime = '';
      row.collectRejection = false;
    }
    return false;*/
  }

  acceptFunction(event: any, row) {
    /*row.acceptedDateTime = moment.utc(new Date()).local().format();
    this.accepttdate = this.datepipe.transform(new Date(), this.common.dateTimepipeFormat);
    if ((event.target as HTMLInputElement).checked == true) {
      row.accepted = true;
      row.acceptedDisplayDateTime = this.accepttdate;
      row.collectRejection = false;
      row.isRevChecked = false;
      row.reasonForRejectionId = false;
    } else {
      row.accepted = false;
      row.acceptedDisplayDateTime = '';
      row.collectRejection = true;
      row.isRevChecked = false;
    }
    return false;*/
  }

  rejectFunction(event: any, row) {
    /*if ((event.target as HTMLInputElement).checked == true) {
      row.isSampleRecieved = false;
      row.isRevChecked = true;
      row.reasonForRejectionId = false;
    } else {
      row.isSampleRecieved = true;
      row.isRevChecked = false;
      row.reasonForRejectionId = true;
    }
    return false;*/
  }
}


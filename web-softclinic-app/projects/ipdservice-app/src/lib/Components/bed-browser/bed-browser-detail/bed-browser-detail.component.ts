import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonDropdownModel, CommonMethod, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../../services/SharedService';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'ipd-bed-browser-detail',
  templateUrl: './bed-browser-detail.component.html',
  styleUrls: ['./bed-browser-detail.component.css']
})
export class BedBrowserDetailComponent implements OnInit {

  @Output() closeModal = new EventEmitter<any>();
  @Input() bedInfo: any;

  bedNumber: string;
  bedPath: string;
  patientName: string;
  admissionNo: string;
  crNumber: string;
  consultantName: string;
  treatingName: string;
  bedImg: string;
  doctorData: any;
  admissionDate: string;
  ganderdata: CommonDropdownModel[] = [];

  constructor(public translationService: ResourceTranslationService,
    public sharedservice: SharedService,
    public datepipe: DatePipe,
    public commonmethod: CommonMethod) { }

  ngOnInit(): void {
    this.BindMasterData();
    this.bedNumber = this.bedInfo.displayName;
    this.patientName = this.bedInfo.patientName + ', ' + this.bedInfo.patientage;
    this.bedPath = this.bedInfo.bedLocationHierarcy;
    this.crNumber = this.bedInfo.crnumber;
    this.admissionNo = this.bedInfo.admissionNo;
    this.bedImg = this.bedInfo.imgPath;
    this.admissionDate = this.datepipe.transform(new Date(this.bedInfo.admissionData), this.commonmethod.dateTimepipeFormat);
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.closeModal.emit();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.geConsultingDoctorList(),
        this.sharedservice.fetch_Enum_From_PatientService("Gender")
      ]).then(function (response: any) {
        current.doctorData = response[0];
        const doctorName = current.doctorData.find(
          (x) => x.id === current.bedInfo.consultantId
        );
        if(doctorName) {
          current.consultantName = doctorName.name;
        }

        const doctorTreatingName = current.doctorData.find(
          (x) => x.id === current.bedInfo.doctorTreatingId
        );
        if(doctorTreatingName) {
          current.treatingName = doctorTreatingName.name;
        }
        resolve();
      });
    });
  }
}

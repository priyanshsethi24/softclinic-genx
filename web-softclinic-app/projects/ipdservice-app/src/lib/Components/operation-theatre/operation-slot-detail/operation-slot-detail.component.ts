import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonMethod, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../../services/SharedService';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import moment from 'moment';
import { OperationAddModel } from '../../../models/operation-theatre-model';

@Component({
  selector: 'ipd-operation-slot-detail',
  templateUrl: './operation-slot-detail.component.html',
  styleUrls: ['./operation-slot-detail.component.css']
})
export class OperationSlotDetailComponent implements OnInit {

  @Input() item: OperationAddModel;
  @Output() OnModalClose = new EventEmitter<any>();
  timeSlotDto: any;
  constructor(
    public translationService: ResourceTranslationService,
    private sharedservice: SharedService,
    public common: CommonMethod,
    private formValidationService: FormValidationService,
    private modalService: NgbModal) { }

  ngOnInit(): void {
    console.log(this.item);
    let tenantId = this.common.getTokenValue('TenantId');
    let openModelFor;
    if(!this.item.operationStartTime && !this.item.operationEndTime) {
      openModelFor = "OperationStartTime";
    }
    if(this.item.operationStartTime && !this.item.operationEndTime) {
      openModelFor = "OperationEndTime";
    }
    if(this.item.operationStartTime && this.item.operationEndTime) {
      openModelFor = "";
    }

    if(!this.item.id) {
      this.item.id = "00000000-0000-0000-0000-000000000000";
    }

    this.sharedservice.getSlotDetail(moment(this.item.operationDate).format('YYYY-MM-DD'), this.item.id, this.item.doctorId, this.item.facilityId, this.item.clinicId, tenantId, this.item.patientId, openModelFor).then((res) => {
      console.log(res);
      console.log(moment().format('HH:mm'))
      this.timeSlotDto = res.timeSlotDto;

    }).catch(() => {
      this.formValidationService.showFailerToast(this.translationService.translate('Appointmentdetail.SlotValidation'));
    });
  }

  onSlotSelect(item, index) {
    this.OnModalClose.emit(item.slotimes);
  }

  convertTo12HourFormat(time: string): string {
    return moment(time, 'HH:mm').format('hh:mm A');
  }
}

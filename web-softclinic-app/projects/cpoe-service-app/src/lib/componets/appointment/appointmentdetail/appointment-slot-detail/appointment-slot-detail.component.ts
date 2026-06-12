import { Component, Input, EventEmitter, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonMethod, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../../../services/shared.service';
import moment from 'moment';

@Component({
  selector: 'cpoe-appointment-slot-detail',
  templateUrl: './appointment-slot-detail.component.html',
  styleUrls: ['./appointment-slot-detail.component.css']
})
export class AppointmentSlotDetailComponent implements OnInit {

  @Input() item: any;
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
    this.sharedservice.getSlotDetail(moment(this.item.appointmentDate).format('YYYY-MM-DD'), this.item.doctorId, this.item.facilityId, this.item.originalClinicId, this.item.departmentId, tenantId, this.item.patientId).then((res) => {
      console.log(res);
      console.log(moment().format('HH:mm'))
      // if (moment(this.item.appointmentDate).format('YYYY-MM-DD') == moment().format('YYYY-MM-DD')) {
      //   this.timeSlotDto = res.timeSlotDto.filter(x => x.slotimes > moment().format('HH:mm'))
      // }
      // else {
      this.timeSlotDto = res.timeSlotDto;
      // }

    }).catch(() => {
      this.formValidationService.showFailerToast(this.translationService.translate('Appointmentdetail.SlotValidation'));
    });
  }

  onSlotSelect(item, index) {
    // this.item.startTime = item[index].slotimes
    this.OnModalClose.emit(item.slotimes);
  }

  convertTo12HourFormat(time: string): string {
    return moment(time, 'HH:mm').format('hh:mm A');
  }

}

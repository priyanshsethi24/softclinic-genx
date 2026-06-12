import { GeneralApplicationConfigurationModel } from './../../../models/general-application-configuration-model';
import { CommonDropdownModel } from 'pck-general-components';
import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { SharedService } from '../../../services/shared.service';
import { TimeZoneService } from '../../../services/timezone-service';


@Component({
  selector: 'cmn-application-date-time-formats',
  templateUrl: './application-date-time-formats.component.html',
  styleUrls: ['./application-date-time-formats.component.scss']
})
export class ApplicationDateTimeFormatsComponent implements OnInit {

  @Input() submitted: boolean;
  @Input() ApplicationDateTimeFormatsrmgroup: FormGroup;
  @Input() formGroup: FormGroup;
  @Input() item: GeneralApplicationConfigurationModel = new GeneralApplicationConfigurationModel()
  DateData: CommonDropdownModel[] = [];
  TimeData: CommonDropdownModel[] = [];
  timezones: any;
  countries: any;
  timeZoneData: any = [];


  constructor(private sharedService: SharedService,
    public timeZoneService: TimeZoneService) { }

  ngOnInit(): void {

    this.sharedService.fetch_Enum_Time("Time").then((response) => {
      this.TimeData = response;
    });

    this.sharedService.fetch_Enum_Date("Date").then((response) => {
      this.DateData = response;
    });

    this.timeZoneService.fetchOdata("", "").then((response) => {
      this.timeZoneData = response;
    })
  }

  onDateFormatChange(event) {
    this.item.dateFormate = event;
  }

  onTimeFormatChange(event) {
    this.item.timeFormate = event;
  }

  onTimeZoneChange(event) {
    this.item.timezoneId = event;
  }
}

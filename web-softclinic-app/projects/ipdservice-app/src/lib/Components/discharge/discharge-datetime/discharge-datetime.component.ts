import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CommonDropdownModel, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
//import { Discharge } from '../../../models/discharge-Model';
import { DischargeService } from '../../../services/discharge-service';
import { SharedService } from '../../../services/SharedService';

@Component({
  selector: 'ipd-discharge-datetime',
  templateUrl: './discharge-datetime.component.html',
  styleUrls: ['./discharge-datetime.component.scss']
})
export class DischargeDatetimeComponent implements OnInit {



  constructor(public sharedservice: SharedService,
    private directAdmission: DischargeService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {


  }



}

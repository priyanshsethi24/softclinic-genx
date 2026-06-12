import { ViewContainerRef } from '@angular/core';
import { ColorPickerService, Cmyk } from 'ngx-color-picker';
import { Component, OnInit, ViewChild, Input } from "@angular/core";
import { FormGroup, FormControl, Validators } from '@angular/forms';
import {
  CommonDropdownModel,
  ResourceTranslationService,
  FormValidationService,
  MatSelectComponent,
} from "pck-general-components";
import { Router, ActivatedRoute } from "@angular/router";
import { RejectedResponse } from "pck-api";
import { Observable, Subject, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, tap, switchMap, catchError, merge, map } from 'rxjs/operators';
import { NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { ApplicationConfigurationMasterModel } from '../../../models/application-configuration-master-model';
import { SharedService } from '../../../services/shared.service';
@Component({
  selector: 'cmn-colorcode-configuration-schedularslot',
  templateUrl: './colorcode-configuration-schedularslot.component.html',
  styleUrls: ['./colorcode-configuration-schedularslot.component.scss']
})
export class ColorcodeConfigurationSchedularslotComponent implements OnInit {
  @Input() item: ApplicationConfigurationMasterModel = new ApplicationConfigurationMasterModel();

  @Input() submitted: boolean;
  @Input() formGroup: FormGroup;

  ngOnInit(): void {
  }
  constructor(public vcRef: ViewContainerRef, private cpService: ColorPickerService, private sharedService: SharedService) { }

  onEventLog(event: any, propertyName: string) {
    this.item[propertyName] = event;
    console.log(event);
  }

}

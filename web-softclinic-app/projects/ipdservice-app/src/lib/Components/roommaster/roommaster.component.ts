import { RoommasterService } from './../../services/roommaster-service';
import { RoommasterModel } from './../../models/roommaster-model';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormValidationService, ResourceTranslationService, MatSelectComponent } from 'pck-general-components';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { RejectedResponse } from 'pck-api';
import { CommonDropdownModel } from "pck-general-components";
import { WardmasterService } from '../../services/wardmaster-service';

@Component({
  selector: 'ipd-roommaster',
  templateUrl: './roommaster.component.html',
  styleUrls: ['./roommaster.component.scss']
})
export class RoommasterComponent implements OnInit {

  @ViewChild('wardListDDL', { static: true })
  private wardListComponent: MatSelectComponent;

  item: RoommasterModel = new RoommasterModel();
  addCustomUser = (term) => ({ id: term, name: term });
  wardlist: CommonDropdownModel[] = [];
  submitted = false;
  module: string = "ROOMMASTER";
  fileList: FileList;

  formGroup = new FormGroup({
    Code: new FormControl(null),
    Name: new FormControl("", Validators.required),
    WardName: new FormControl(null, Validators.required),
    Status: new FormControl(null),
  });
  constructor(private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private RoommasterService: RoommasterService,
    private WardmasterService: WardmasterService) { }


  ngOnInit() {
    this.WardmasterService
      .fetchOdata("", "")
      .then((response: any) => {
        this.wardlist = response.value;
        this.route.params.subscribe((params) => {
          var id = params["id"];
          if(id) {
            this.RoommasterService.getRoomMaster(id).then((response: RoommasterModel) => {
              this.item = response;
            });
          }
          else {
            this.item = new RoommasterModel();
            this.item.status = "ACTIVE";
          }
        });
      });
  }
  get f() {
    return this.formGroup.controls;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(this.item.id) {
        this.RoommasterService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
      } else {
        this.RoommasterService.create(this.item).then((response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.recordsave"));
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
      }
    }

    catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }
  onWardSelection(id) {
    this.item.wardId = id;
  }
  onBackClick() {
    this.backToList();
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  private backToList() {
    this.router.navigate(["ipdservice/roommasterlist"]);
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
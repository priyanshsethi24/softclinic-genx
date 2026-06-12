import { WardmasterService } from './../../services/wardmaster-service';
import { WardmasterModel } from './../../models/wardmaster-model';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { RejectedResponse } from 'pck-api';

@Component({
  selector: 'ipd-wardmaster',
  templateUrl: './wardmaster.component.html',
  styleUrls: ['./wardmaster.component.scss']
})
export class WardmasterComponent implements OnInit {
  @ViewChild("imagefile", { static: true }) imagefile: ElementRef;
  item: WardmasterModel = new WardmasterModel();
  addCustomUser = (term) => ({ id: term, name: term });
  module: string = "WARDMASTER";
  fileList: FileList;

  formGroup = new FormGroup({
    Code: new FormControl(null),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;

  constructor(private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private WardmasterService: WardmasterService) { }


  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.WardmasterService
          .getWardMaster(id)
          .then((response) => {
            this.item = response;

          });
      } else {
        this.item = new WardmasterModel();
        this.item.status = "ACTIVE";
      }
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
        this.WardmasterService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
      } else {
        this.WardmasterService.create(this.item).then((response) => {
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
    this.router.navigate(["ipdservice/wardmasterlist"]);
  }
  _handleReaderLoaded(e) {
    let reader = e.target;
    // var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    // this.item.symbol = base64result;
  }
  deleteimage() {
    this.item.symbol = "";

    this.imagefile.nativeElement.value = ""

  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
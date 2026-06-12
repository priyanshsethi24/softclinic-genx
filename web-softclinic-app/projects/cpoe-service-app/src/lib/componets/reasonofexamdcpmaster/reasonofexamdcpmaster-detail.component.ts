import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { ReasonofexamdcpmasterModel } from '../../models/reasonofexamdcpmaster-model';
import { ReasonofexamdcpmasterService } from '../../services/reasonofexamdcpmaster-service';

@Component({
  selector: 'cpoe-reasonofexamdcpmaster-detail',
  templateUrl: './reasonofexamdcpmaster-detail.component.html',
  styleUrls: ['./reasonofexamdcpmaster-detail.component.scss']
})
export class ReasonofexamdcpmasterDetailComponent implements OnInit {
  item: ReasonofexamdcpmasterModel;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "REASON_OF_EXAM_DCP";
  constructor(private reasonofexamdcpmasterService: ReasonofexamdcpmasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.reasonofexamdcpmasterService
          .getReasonOfExamDCPMaster(id)
          .then((response) => {
            this.item = response;
          });
      }
      else {
        this.item = new ReasonofexamdcpmasterModel();
        this.item.status = "ACTIVE";
      }
    });
  }


  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }


  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(this.item.id) {
        this.reasonofexamdcpmasterService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.reasonofexamdcpmasterService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            (button as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    } catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }

  }
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["cpoe/reasonofexamdcpmaster"]);
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}

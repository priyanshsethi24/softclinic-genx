import { Component, OnInit } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { BallonMasterModel } from '../../models/ballon-master-model';
import { BallonMasterService } from '../../services/ballon-master-service';
@Component({
  selector: 'nic-ballon-details',
  templateUrl: './ballon-details.component.html',
  styleUrls: ['./ballon-details.component.scss']
})
export class BallonDetailsComponent implements OnInit {
  item: BallonMasterModel = new BallonMasterModel();
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "BALLON";

  constructor(private ballonMasterService: BallonMasterService,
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
        this.ballonMasterService.getBallonMaster(
          id
        ).then((response) => {
          this.item = response;
        });
      }
      else {
        this.item = new BallonMasterModel();
        this.item.status = "ACTIVE";
      }
    });
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.id) {
      this.ballonMasterService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("Common.UpdateMsg"));
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.ballonMasterService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["softcath/ballon"]);
  }
}


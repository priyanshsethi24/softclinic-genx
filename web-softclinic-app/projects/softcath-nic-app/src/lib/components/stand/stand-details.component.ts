import { Component, OnInit } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { StandMasterModel } from '../../models/stand-master-model';
import { StandMasterService } from '../../services/stand-master-service';

@Component({
  selector: 'nic-stand-details',
  templateUrl: './stand-details.component.html',
  styleUrls: ['./stand-details.component.scss']
})
export class StandDetailsComponent implements OnInit {
  item: StandMasterModel = new StandMasterModel();
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "STENT";

  constructor(private standMasterService: StandMasterService,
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
        this.standMasterService.getStandMaster(
          id
        ).then((response) => {
          this.item = response;
        });
      }
      else {
        this.item = new StandMasterModel();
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
      this.standMasterService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("Common.UpdateMsg"));
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.standMasterService.create(this.item).then(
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
    this.router.navigate(["softcath/stand"]);
  }
}

import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { DiagnosisStageModel } from '../../models/diagnosis-stage-model';
import { DiagnosisStageService } from '../../services/diagnosis-stage-service';

@Component({
  selector: 'cpoe-diagnosis-stage-detail',
  templateUrl: './diagnosis-stage-detail.component.html',
  styleUrls: ['./diagnosis-stage-detail.component.scss']
})
export class DiagnosisStageDetailComponent implements OnInit {

  item: DiagnosisStageModel;
  addCustomUser = (term) => ({ id: term, name: term });
  module: string = "DIAGNOSIS_STAGE";
  fileList: FileList;

  @ViewChild("stagetypeDataList", { static: true })
  private stageTypeListComponent: MatSelectComponent;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    StageType: new FormControl("", Validators.required)
  });
  submitted = false;

  constructor(private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private diagnosisstageservice: DiagnosisStageService) { }

  ngOnInit() {
    this.diagnosisstageservice.fetch_Enum('StageType').then((response: any) => {
      this.stageTypeListComponent.setDataSource(response);
    });

    this.route.params.subscribe((params) => {
      var id = params["id"];

      if(id) {
        this.diagnosisstageservice
          .getDiagnosisStagenmaster(id)
          .then((response) => {
            this.item = response;
            this.stageTypeListComponent.selected = this.item.stageType;
          });
      }
      else {
        this.item = new DiagnosisStageModel();
        this.item.status = "ACTIVE";
      }
    });
  }

  get f() {
    return this.formGroup.controls;
  }

  onStageTypeChange(event) {
    this.item.stageType = event;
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
      this.item;
      this.submitted = true;
      this.formGroup.markAllAsTouched();
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      if(this.item.id) {
        this.diagnosisstageservice.update(this.item).then(() => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.diagnosisstageservice.create(this.item).then(
          () => {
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
    }
    catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }

  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["cpoe/diagnosisstage"]);
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}

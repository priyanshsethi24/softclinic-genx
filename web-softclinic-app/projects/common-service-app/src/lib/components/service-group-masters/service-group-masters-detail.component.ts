import { Component, ElementRef, OnInit, ViewChild, Input, EventEmitter, Output } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { ServiceModel } from "../../models/service-model";
import { ServicesService } from "../../services/services-service";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  CommonDropdownModel,
  ResourceTranslationService,
  MatSelectComponent,
} from "pck-general-components";
import { ServiceGroupRelationModel } from "../../models/service-group-relation-model";

@Component({
  selector: "cmn-service-group-masters-detail",
  templateUrl: "./service-group-masters-detail.component.html",
  styleUrls: ["./service-group-masters-detail.component.scss"],
})
export class ServiceGroupMastersDetailComponent implements OnInit {
  @ViewChild("ServiceGroupIdList", { static: true })
  private ServiceGroupIdListComponent: MatSelectComponent;

  @Input() item: ServiceModel;
  @Output() callBackfn: EventEmitter<any> = new EventEmitter<any>();

  Servicedata: CommonDropdownModel[] = [];
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    ServiceName: new FormControl("", Validators.required),
    ServiceGroupId: new FormControl(null),
    ServiceSynonymName: new FormControl(null, Validators.pattern("^[a-zA-Z ]+$")),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "SERVICE";
  @Output() closeModal = new EventEmitter<any>();
  constructor(private servicesService: ServicesService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) {
  }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.servicesService.fetchOdata("type eq 'servicegroup'", "")
      .then((response: any) => {
        //this.Servicedata = response.value;
        this.ServiceGroupIdListComponent.setDataSource(response.value);
      });
    // this.route.params.subscribe((params) => {
    //  var id = params["id"];
    var id = this.item.id;
    if(id) {
      this.servicesService.getService(id).then((response) => {
        this.item = response;
        if(this.item.serviceGroupRelation === null) {
          this.item.serviceGroupRelation = new ServiceGroupRelationModel();
        }

      });
    }
    else {
      this.item = new ServiceModel();
      this.item.status = "ACTIVE";
      this.item.serviceGroupRelation = new ServiceGroupRelationModel();
    }
    // });
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  onServiceGroupIdSelection(event) {
    this.item.serviceGroupRelation.serviceGroupId = event;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.controls['Code'].setValue(this.item.code);
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.item.serviceGroupId = this.item.serviceGroupRelation.serviceGroupId;
    this.item.type = "servicegroup";
    if(this.item.id) {
      this.servicesService.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.servicesService.create(this.item).then(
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
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    //this.router.navigate(["generalmaster/service-group"]);
    this.closeModal.emit();
  }

  radioChange(event) {
    this.item.sectionApplicable = !this.item.sectionApplicable;
  }
}

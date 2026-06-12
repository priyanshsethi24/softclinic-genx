import {
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  Input,
  EventEmitter,
  Output,
  HostListener,
} from "@angular/core";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { ContainerTypeService } from "../../services/container-type-service";
import { AdditiveFixativeService } from "../../services/additive-fixative-service";
import { Router, ActivatedRoute } from "@angular/router";
import { RejectedResponse } from "pck-api";
import { ContainerTypeModel } from "../../models/container-type-model";
import { SharedService } from "../../services/shared.service";
import { NgxSpinnerService } from "ngx-spinner";

@Component({
  selector: "app-container-type-detail",
  templateUrl: "./container-type-detail.component.html",
  styleUrls: ["./container-type-detail.component.scss"],
})
export class ContainerTypeDetailComponent implements OnInit {
  @ViewChild("AdditiveFixativeDDL", { static: false })
  public AdditiveFixativeDDLComponent: MatSelectComponent;
  @ViewChild("UomDataDDL", { static: false })
  public UomDataDDLComponent: MatSelectComponent;
  @ViewChild("YieldUOMDDL", { static: false })
  public YieldUOMDDLComponent: MatSelectComponent;

  //@Input() item: ContainerTypeModel;
  @Input() id: string;
  item: ContainerTypeModel;
  @Output() callBackfn: EventEmitter<any> = new EventEmitter<any>();

  formGroup = new FormGroup({
    Code: new FormControl("", [Validators.required, Validators.maxLength(50)]),
    Name: new FormControl("", [Validators.required, Validators.maxLength(50)]),
    AdditiveFixative: new FormControl(null),
    Yield: new FormControl(null),
    YieldUom: new FormControl(null),
    Size: new FormControl("", Validators.required),
    SizeUom: new FormControl("", Validators.required),
    MaterialTissue: new FormControl(null),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "CONTAINER_TYPE";
  //AdditiveFixativeData: any = [];
  //UomData: any = [];
  isAdditiveFixativedisabled: boolean = true;
  @Output() closeModal = new EventEmitter<any>();
  constructor(
    private containerTypeService: ContainerTypeService,
    private additiveFixativeService: AdditiveFixativeService,
    private router: Router,
    private sharedService: SharedService,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private spinner: NgxSpinnerService,
  ) {}
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.item = new ContainerTypeModel();
    this.sharedService.getAdditiveFixativeList("", "").then((response: any) => {
      //this.AdditiveFixativeData = response.value;
      this.AdditiveFixativeDDLComponent.setDataSource(response.value);
    });
    this.sharedService
      .getPreparationTimeUOMList("uomTypeId eq 'CONTAINERTYPE'", "")
      .then((response: any) => {
        //this.UomData = response.value;
        this.UomDataDDLComponent.setDataSource(response.value);
        this.YieldUOMDDLComponent.setDataSource(response.value);
      });
    this.ConditionalValidation();

    //this.route.params.subscribe((params) => {
    //  var id = params["id"];
    // var id = this.item.id;
    if (this.id) {
      this.spinner.show("containerTypeSpinner");
      this.containerTypeService.getcontainertype(this.id).then((response) => {
        this.spinner.hide("containerTypeSpinner");
        this.item = response;
        if (this.item.materialTissue == true) {
          this.isAdditiveFixativedisabled = false;
        }
      });

      setTimeout(() => {
        this.sharedService
          .getAdditiveFixativeList("", "")
          .then((response: any) => {
            //this.AdditiveFixativeData = response.value;
            this.AdditiveFixativeDDLComponent.setDataSource(response.value);
          });

        this.sharedService
          .getPreparationTimeUOMList("uomTypeId eq 'CONTAINERTYPE'", "")
          .then((response: any) => {
            //this.UomData = response.value;
            this.UomDataDDLComponent.setDataSource(response.value);
            this.YieldUOMDDLComponent.setDataSource(response.value);
          });
      }, 333);
    } else {
      this.item = new ContainerTypeModel();
      this.item.status = "ACTIVE";
    }
    //});
    //console.log(this.item);
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  onAdditiveFixativeSelection(id) {
    this.item.additiveFixative = id;
  }
  onyieldUomSelection(id) {
    this.item.yieldUom = id;
  }
  onUomDataSelection(id) {
    this.item.sizeUom = id;
  }
  save(event?: any) {
    let button = null;
    if (event) {
      button = event.target || event.srcElement;
      if (button) {
        (button as HTMLElement).setAttribute("disabled", "true");
      }
      const buttonElement =
        event.srcElement && event.srcElement.disabled === undefined
          ? event.srcElement.parentElement
          : event.srcElement;
      if (buttonElement) {
        buttonElement.setAttribute("disabled", true);
      }
    }
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if (this.formGroup.invalid) {
        if (button) {
          (button as HTMLElement).removeAttribute("disabled");
        }
        return;
      }
      if (this.item.id) {
        this.containerTypeService.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg"),
            );
            if (button) {
              (button as HTMLElement).removeAttribute("disabled");
            }
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            if (button) {
              (button as HTMLElement).removeAttribute("disabled");
            }
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      } else {
        this.containerTypeService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg"),
            );
            if (button) {
              (button as HTMLElement).removeAttribute("disabled");
            }
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            if (button) {
              (button as HTMLElement).removeAttribute("disabled");
            }
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      }
    } catch (error) {
      if (button) {
        (button as HTMLElement).removeAttribute("disabled");
      }
    }
  }

  @HostListener("window:keydown", ["$event"])
  onKeyboardShortcut(event: KeyboardEvent) {
    if (event.ctrlKey && (event.key === "s" || event.key === "S")) {
      event.preventDefault();
      this.save();
    } else if (event.key === "Escape") {
      event.preventDefault();
      this.onBackClick();
    } else if (
      event.altKey &&
      event.shiftKey &&
      (event.key === "x" || event.key === "X")
    ) {
      event.preventDefault();
      this.onBackClick();
    }
  }

  onMaterialTissueChange(item, field) {
    if (field == "materialTissue") {
      this.item.materialTissue = !item.materialTissue;
      this.isAdditiveFixativedisabled = !item.materialTissue;
      this.ConditionalValidation();
    }
  }
  ConditionalValidation() {
    if (this.isAdditiveFixativedisabled == false) {
      //disabled
      this.formGroup
        .get("AdditiveFixative")
        .setValidators([Validators.required]);
      this.sharedService
        .getAdditiveFixativeList("", "")
        .then((response: any) => {
          //this.AdditiveFixativeData = response.value;
          this.AdditiveFixativeDDLComponent.setDataSource(response.value);
        });
      if (this.formGroup.get("Yield").value == null) {
        this.formGroup.get("Yield").setValue(0);
      }
    } else if (this.isAdditiveFixativedisabled == true) {
      //enabled
      this.formGroup.get("Yield").setValidators(null);
      this.formGroup.get("Yield").setValue(0);
      this.formGroup.get("YieldUom").setValidators(null);
      this.formGroup.get("AdditiveFixative").setValidators(null);
    }
    this.formGroup.get("Yield").updateValueAndValidity();
    this.formGroup.get("YieldUom").updateValueAndValidity();
    this.formGroup.get("AdditiveFixative").updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    //this.router.navigate(["laboratory/container-type"]);
    this.closeModal.emit();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  onYieldValueChange(field) {
    if (field.value == null || field.value == "") {
      this.item.yield = 0;
    } else {
      this.item.yield = field.value;
    }
  }
}

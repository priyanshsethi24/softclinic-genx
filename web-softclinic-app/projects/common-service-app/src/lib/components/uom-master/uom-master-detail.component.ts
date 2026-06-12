import { Component, OnInit, ViewChild } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { UOMMasterModel } from "../../models/uom-master-model";
import { UOMMasterService } from "../../services/uom-master-service";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  ResourceTranslationService,
  CommonDropdownModel,
  MatSelectComponent,
} from "pck-general-components";
import { UOMMasterConversionModel } from "../../models/uom-master-convertsion-model";

@Component({
  selector: "cmn-uom-master-detail",
  templateUrl: "./uom-master-detail.component.html",
  styleUrls: ["./uom-master-detail.component.scss"],
})
export class UomMasterDetailComponent implements OnInit {
  @ViewChild('fromUomIdList', { static: false })
  private fromUomIdListComponent: MatSelectComponent;
  @ViewChild('toUomIdList', { static: false })
  private toUomIdListComponent: MatSelectComponent;
  @ViewChild('UOMTypedataList', { static: false })
  private UOMTypedataListComponent: MatSelectComponent;



  item: UOMMasterModel;
  showUOMConversion: boolean = false;
  isFromUomEnable: boolean = false;
  isEdit: boolean = false;
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    UOMType: new FormControl("", Validators.required),
    UomCodePlural: new FormControl("", Validators.maxLength(300)),
    NoOfDecimal: new FormControl("", [Validators.pattern("^[0-9- ]*$"), Validators.maxLength(2), Validators.min(0), Validators.max(10)]),
    Status: new FormControl(null),
    FromUnit: new FormControl(null),
    ToUnit: new FormControl(null),
    ConverstionFormula: new FormControl([null, Validators.max(50)]),
    ToUnitValue: new FormControl(""),
    FromUnitValue: new FormControl("")
  });
  submitted = false;
  module: string = "UOM";
  public isConversationUom: any;
  isDefaultDisable: boolean = false;

  constructor(private uomMasterService: UOMMasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) {
    this.item = new UOMMasterModel();
    this.item.uomMasterConversion = new UOMMasterConversionModel();
  }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.isConversationUom = true;
    this.uomMasterService.fetch_Enum("UOMType").then((response) => {
      this.UOMTypedataListComponent.setDataSource(response);
    });

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.isConversationUom = null;
        this.isEdit = true;
        this.isFromUomEnable = true;
        this.uomMasterService.getUOMMaster(id).then((response) => {
          this.item = response;

          this.item.uomMasterConversion.fromuomvalue = response.uomMasterConversion.fromuomvalue;
          this.item.uomMasterConversion.touomvalue = response.uomMasterConversion.touomvalue;

          if(this.item.isdefault === "true") {
            this.item.isdefaultchecked = true;
          } else {
            this.item.isdefaultchecked = false;
          }

          if(this.item.isuomconversion === "true") {
            this.item.isuomconversionchecked = true;

            this.showUOMConversion = true;
            if(this.item.uomTypeId) {
              this.onUOMTypeChange(this.item.uomTypeId);
            }
          } else {
            this.item.isuomconversionchecked = false;
          }
          if(response.uomMasterConversion == null) {
            this.item.uomMasterConversion = new UOMMasterConversionModel();
          }

        });
      } else {
        this.item = new UOMMasterModel()
        this.item.uomMasterConversion = new UOMMasterConversionModel();
        this.item.status = "ACTIVE";
      }
    });
    // this.isDefaultDisable = true;
  }
  onUOMTypeChange(event) {
    this.item.uomTypeId = event;
    this.uomMasterService.fetchOdata("isDefault eq 'true' and uomTypeId eq '" + this.item.uomTypeId + "'", "").then((response: any) => {
      if(response.value.length > 0) {
        this.isDefaultDisable = true;
      }
      else {
        this.isDefaultDisable = false;
      }
    });

    this.uomMasterService.fetchOdata("uomTypeId eq '" + this.item.uomTypeId + "'", "").then((response: any) => {
      if(!this.item.id && !this.isEdit) {
        this.item.uomMasterConversion.fromUomId = "";
        //this.item.uomMasterConversion.toUomId = "";
      }
      this.fromUomIdListComponent.selected = this.item.uomMasterConversion.fromUomId;
      //this.toUomIdListComponent.selected = this.item.uomMasterConversion.toUomId;
      this.fromUomIdListComponent.setDataSource(response.value);
      this.toUomIdListComponent.setDataSource(response.value);
    });

  }
  onFormUOMSelection(id) {
    this.item.uomMasterConversion.fromUomId = id;
  }
  ontoUOMSelection(id) {
    this.item.uomMasterConversion.toUomId = id;

  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onUOMStatusChange() {
    this.showUOMConversion = this.item.isuomconversionchecked;
    if(this.item.uomTypeId) {
      this.onUOMTypeChange(this.item.uomTypeId);
    }
    this.formGroup.get("ToUnit").clearValidators();
    this.formGroup.get("ConverstionFormula").clearValidators();
    if(this.showUOMConversion == true) {
      this.formGroup.get("ToUnit").setValidators([Validators.required]);
      this.formGroup.get("ConverstionFormula").setValidators([Validators.required, Validators.maxLength(50)]);
    }
    this.formGroup.get("ToUnit").updateValueAndValidity();
    this.formGroup.get("ConverstionFormula").updateValueAndValidity();
    this.formGroup.updateValueAndValidity();

  }
  onTextValueChange(field) {
    if(field.text == "uomMasterConversion.conversionformula") {
      this.item.uomMasterConversion.conversionformula = field.value;
    }
    else if(field.text == "uomMasterConversion.fromuomvalue") {
      this.item.uomMasterConversion.fromuomvalue = field.value;
    } else if(field.text == "uomMasterConversion.touomvalue") {
      this.item.uomMasterConversion.touomvalue = field.value;
    } else {
      this.item[field.text] = field.value;
    }
    if (this.item.noofdecimal > 10)
      this.formGroup.controls["NoOfDecimal"].setErrors({ 'CustomError': true });
  }
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

    this.formGroup.controls["Code"].setValue(this.item.code);
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.item.uomMasterConversion.toUomId == "00000000-0000-0000-0000-000000000000") {
      this.item.uomMasterConversion.toUomId = "";
    }
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if(this.item.uomMasterConversion.fromUomId == "") {
      this.item.uomMasterConversion.fromUomId = "00000000-0000-0000-0000-000000000000";
    }
    if(this.item.uomMasterConversion.toUomId == "") {
      this.item.uomMasterConversion.toUomId = "00000000-0000-0000-0000-000000000000";
    }

    if(this.item.isdefaultchecked == true) {
      this.item.isdefault = "true";
    } else {
      this.item.isdefault = "false";
    }

    if(this.item.isuomconversionchecked == true) {
      this.item.isuomconversion = "true";
    } else {
      this.item.isuomconversion = "false";
    }

    if(this.item.id) {
      this.uomMasterService.update(this.item).then((response) => {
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
      this.uomMasterService.create(this.item).then(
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
    this.router.navigate(["generalmaster/uommaster"]);
  }
}

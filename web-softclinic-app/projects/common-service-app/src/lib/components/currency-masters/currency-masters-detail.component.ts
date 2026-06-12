import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { CurrencyMasterModel } from "../../models/currency-master-model";
import { CurrencyMasterService } from "../../services/currency-master-service";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { DomSanitizer } from '@angular/platform-browser';
@Component({
  selector: "cmn-currency-masters-detail",
  templateUrl: "./currency-masters-detail.component.html",
  styleUrls: ["./currency-masters-detail.component.scss"],
})
export class CurrencyMastersDetailComponent implements OnInit {
  item: CurrencyMasterModel;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    ShortName: new FormControl("", [Validators.required, Validators.pattern("^[a-zA-Z ]+$")]),
    DecimalPlaces: new FormControl("", [Validators.required, Validators.pattern("^[0-9]+$")]),
  });
  submitted = false;
  module: string = "CURRENCY";

  constructor(private CurrencyMasterService: CurrencyMasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private sanitizer: DomSanitizer) { }

  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.CurrencyMasterService.getCurrencyMaster(id).then((response) => {
          this.item = response;
          if(this.item.base64SymbolString != undefined ||
            this.item.base64SymbolString != ""
          ) {
            this.item.base64SymbolString = this.sanitizer.bypassSecurityTrustUrl(
              this.item.base64SymbolString
            );
          }

        });
      }
      else {
        this.item = new CurrencyMasterModel();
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
    if(typeof this.item.base64SymbolString != "string" &&
      this.item.base64SymbolString != undefined
    ) {
      this.item.base64SymbolString = this.item.base64SymbolString.changingThisBreaksApplicationSecurity;
    }

    if(this.item.id) {
      this.CurrencyMasterService.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    } else {
      this.CurrencyMasterService.create(this.item).then(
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
  public picked(event) {
    let fileList: FileList = event.target.files;
    if(fileList.length > 0) {
      const file: File = fileList[0];
      this.handleInputChange(file); //turn into base64
    }
  }

  handleInputChange(files) {
    var file = files;
    var pattern = /image-*/;
    var reader = new FileReader();
    if (!file.type.match(pattern)) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("showSuccessToast.imagefile")
      );
      return;
    }
    reader.onloadend = this._handleReaderLoaded.bind(this);
    reader.onload = (_event) => {
      this.item.base64SymbolString = reader.result;
    };
    this.item.symbolName = files.name;
    reader.readAsDataURL(file);
  }

  _handleReaderLoaded(e) {
    let reader = e.target;
    var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    this.item.symbol = base64result;
  }

  deleteimage(photovariable) {
    this.item.symbol = "";
    this.item.base64SymbolString = "";
    photovariable.value = ""
  }
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["generalmaster/currency"]);
  }
}

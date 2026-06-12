import { DatePipe } from "@angular/common";
import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  InlineEditableTableComponent,
  MaskDateInputComponent,
  ResourceTranslationService,
} from "pck-general-components";
import {
  ProcurementTaxConfiguration,
  ProcurementTaxModel,
} from "../../models/procurement-tax-model";
import { ProcurementTaxService } from "../../services/procurement-tax-service";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "invt-procurement-tax-detail",
  templateUrl: "./procurement-tax-detail.component.html",
  styleUrls: ["./procurement-tax-detail.component.css"],
})
export class ProcurementTaxDetailComponent implements OnInit {
  @ViewChild("dateControlFromDate", { static: false })
  public dateControlFromDate: MaskDateInputComponent;
  @ViewChild("InvestigationTable", { static: true })
  public InvestigationTable: InlineEditableTableComponent;
  @Input() item: ProcurementTaxModel;
  @Output() closeModal = new EventEmitter<any>();
  //item: ProcurementTaxModel = new ProcurementTaxModel();
  facilityData: any;
  applicableData: any;
  configurableData: any;
  taxData: any;
  submitted: boolean;
  taxGeneral: string;
  taxConfig: string;
  taxItem: string;
  customLargeWidth = "650px";
  data: ProcurementTaxConfiguration[] = [];
  chkData: ProcurementTaxConfiguration[] = [];
  formGroup: FormGroup;
  taxStructureId: string;
  taxAllData: any;

  private regex: RegExp = new RegExp(/^\d*\.?\d{0,5}$/g);
  private specialKeys: Array<string> = [
    "Backspace",
    "Tab",
    "End",
    "Home",
    "ArrowLeft",
    "ArrowRight",
    "Del",
    "Delete",
  ];

  constructor(public commonmethod: CommonMethod,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    private datePipe: DatePipe,
    private procurementTaxService: ProcurementTaxService) {
    this.procurementTaxService.itemDetails.subscribe((value) => {
      this.addItem(value);
    });
  }

  ngOnInit(): void {
    this.procurementTaxService.taxStructureId.subscribe((value) => {
      this.taxStructureId = value;
      if(value) {
        this.sharedService.gettax(this.taxStructureId).then((res) => {
          this.taxAllData = res;
        });
      }
    });

    this.taxGeneral = this.translationService.translate("Procurement.General");
    this.taxConfig = this.translationService.translate("Procurement.MainTitle");
    this.taxItem = this.translationService.translate(
      "Procurement.TaxApplicableItems"
    );

    this.BindFormGroup();

    if(!this.item) {
      this.item = new ProcurementTaxModel();
      this.item.status = "ACTIVE";
      this.item.taxStructureApplicableItem = [];
      this.item.procurementTaxConfiguration = [];
      this.formGroup.controls["toDate"].disable();
    }
    var id = this.item.id;
    if(id) {
      this.procurementTaxService.getTaxData(id).then((response) => {
        this.item = response;
        this.formGroup.patchValue({
          facilityId: this.item.facilityId,
          taxStructureId: this.item.taxStructureId,
          applicableTo: this.item.applicableTo,
          fromDate: this.item.fromDate,
        });
        this.formGroup.controls["facilityId"].disable();
        this.formGroup.controls["taxStructureId"].disable();
        this.formGroup.controls["applicableTo"].disable();
        if(this.item.toDate == "0001-01-01T00:00:00") {
          this.item.toDateCheck = false;
          this.item.toDate = "";
        } else {
          this.item.toDateCheck = true;
        }
        this.bindCompo();
      });
    } else {
      this.item = new ProcurementTaxModel();
      this.item.taxStructureApplicableItem = [];
      this.item.procurementTaxConfiguration = [];
      this.item.status = "ACTIVE";
      this.formGroup.controls["toDate"].disable();
      this.bindCompo();
    }
    //this.BindMasterData();
  }

  BindFormGroup() {
    this.formGroup = new FormGroup({
      facilityId: new FormControl("", Validators.required),
      applicableTo: new FormControl("", Validators.required),
      taxStructureId: new FormControl("", Validators.required),
      fromDate: new FormControl("", Validators.required),
      toDate: new FormControl(null),
      Status: new FormControl(null),
    });
  }

  public bindCompo() {
    var index: any;
    this.InvestigationTable.bind(
      () =>
        new Promise((resolve, reject) => {
          this.data = [];
          this.BindMasterData()
            .then(() => {
              if(this.item.taxStructureId) {
                this.chkData = [];
                index = this.data.findIndex(
                  (x) => x.taxComponentId == this.item.taxStructureId
                );
                this.data.forEach((ele) => {
                  ele.standardTaxValue = this.taxAllData.taxPercentage;
                });
                if(index >= 0) {
                  this.chkData.push(this.data[index]);
                }
              } else {
                this.data = [];
              }
              resolve(this.chkData);
              //this.disable();
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
    this.InvestigationTable.refresh();
  }

  returnFunction(event, row) {
    if ((event.target as HTMLInputElement).checked) {
      row.applicable = true;
    } else {
      row.applicable = false;
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.item.procurementTaxConfiguration =
      this.InvestigationTable.dataSource.data;

    if(this.item.toDate != "") {
      if (new Date(this.item.fromDate) > new Date(this.item.toDate)) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.ToDateFromDate")
        );
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
    } else {
      this.item.toDate = "0001-01-01T00:00:00";
    }

    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    button.setAttribute("disabled", true);

    let chk: number = 0;
    this.item.procurementTaxConfiguration.forEach((element) => {
      if(element.applicable) {
        chk = chk + 1;
      }
      if(element.standardTaxValue == "" && element.applicable) {
        chk = chk + 1;
      }
    });
    if(chk == 0 || chk > 1) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Procurement.OnlyOneTax")
      );
      button.removeAttribute("disabled");
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.taxStructureApplicableItem.length == 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Procurement.AnyItemCategory")
      );
      button.removeAttribute("disabled");
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    this.submitted = true;
    this.formGroup.markAllAsTouched();
    if(this.formGroup.invalid) {
      button.removeAttribute("disabled");
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    const unique = new Set();
    const showError = this.item.taxStructureApplicableItem.some(
      (element) => unique.size === unique.add(element.itemCategoryId).size
    );
    if(showError) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Procurement.CheckSameCatItem")
      );
      button.removeAttribute("disabled");
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.id) {
      this.procurementTaxService.update(this.item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
      });
    } else {
      this.procurementTaxService.create(this.item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
      });
    }
  }

  onBackClick() {
    this.closeModal.emit();
  }

  onFacilitySelection(event) {
    this.item.facilityId = event;
  }

  onChangeTaxStructure(event) {
    this.item.taxStructureId = event;
    this.procurementTaxService.taxStructureId.next(this.item.taxStructureId);
    this.InvestigationTable.refresh();
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  selectCondition(event) {
    this.item.applicableTo = event;
  }

  onTabClick(event) {}

  onDateChange(datevalue, fieldName) {
    if (fieldName === "fromDate") this.item.fromDate = datevalue;
    else if(fieldName === "toDate") {
      this.item.toDate = datevalue;
    }
  }

  toDateCheck(event) {
    if ((event.target as HTMLInputElement).checked == true) {
      this.formGroup.controls["toDate"].enable();
      this.formGroup.get("toDate").setValidators([Validators.required]);
      this.formGroup.get("toDate").updateValueAndValidity();
      this.formGroup.updateValueAndValidity();
    } else {
      this.item.toDate = "";
      this.formGroup.controls["toDate"].disable();
      this.formGroup.controls["toDate"].setValidators(null);
      this.formGroup.get("toDate").updateValueAndValidity();
      this.formGroup.updateValueAndValidity();
    }
    this.item.toDateCheck = (event.target as HTMLInputElement).checked;
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getFacilityList("", ""),
        this.sharedService.fetch_Enum_From_item("ApplicableForItem"),
        this.sharedService.fetch_Enum_From_stockIssueMethod(
          "ConfigurationStatus"
        ),
        this.sharedService.gettaxs("", ""),
      ]).then(function (response: any) {
        current.facilityData = response[0].value;
        current.applicableData = response[1];
        current.configurableData = response[2];
        current.taxData = response[3].value;
        current.taxSt(current.taxData);

        //current.item.procurementTaxConfiguration = current.taxData;
        resolve();
      });
    });
  }

  taxSt(info) {
    info.forEach((element) => {
      var cond = new ProcurementTaxConfiguration();
      if(this.item.procurementTaxConfiguration.length > 0) {
        const appTo = this.item.procurementTaxConfiguration.find(
          (x) => x.taxComponentId === element.id
        );
        if(appTo) {
          cond.applicable = appTo.applicable;
          cond.standardTaxValue = appTo.standardTaxValue;
        }
      } else {
        cond.applicable = false;
      }
      cond.taxComponentName = element.displayName;
      cond.taxComponentId = element.id;
      this.data.push(cond);
    });
  }

  addItem(data) {
    var itemInfo = this.item.taxStructureApplicableItem.find(
      (x) => x.itemCategoryId == data.itemCategoryId
    );
    if(itemInfo) {
      itemInfo.itemCategoryId = data.itemCategoryId;
      itemInfo.itemName = data.itemName;
      itemInfo.isItemCategory = data.isItemCategory;
      this.item.taxStructureApplicableItem.push(itemInfo);
    } else {
      this.item.taxStructureApplicableItem.push(data);
    }
  }

  onRowEdit(event) {
    if (event.target.value) event.entered = true;
    else event.entered = false;
  }

  numberOnly(event) {
    let value = event.target.value;
    if (this.specialKeys.indexOf(event.key) !== -1) {
      return;
    }
    let current: string = value;
    const position = event.target.selectionStart;
    const next: string = [
      current.slice(0, position),
      event.key == "Decimal" ? "." : event.key,
      current.slice(position),
    ].join("");
    if (next && !String(next).match(this.regex)) {
      event.preventDefault();
    }
  }

  @HostListener('document:keydown.control.s', ['$event'])
  handleSaveShortcut(event: KeyboardEvent) {
    event.preventDefault();
    const fakeEvent = { target: document.createElement('button') };
    this.save(fakeEvent);
  }

  @HostListener('document:keydown.escape', ['$event'])
  @HostListener('document:keydown.alt.shift.x', ['$event'])
  handleCancelShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.onBackClick();
  }
}

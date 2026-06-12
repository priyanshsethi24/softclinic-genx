import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { BedclassModel } from "../../models/bedclass-model";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { BedclassService } from "../../services/bedclass-service";
import { CommonDropdownModel } from "pck-general-components";
import { IDropdownSettings } from "ng-multiselect-dropdown";
import {
  FormValidationService,
  ResourceTranslationService,
  MatSelectComponent,
} from "pck-general-components";
import { RejectedResponse } from "pck-api";
import { SharedService } from "../../services/SharedService";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: "ipd-bedclass-detail",
  templateUrl: "./bedclass-detail.component.html",
  styleUrls: ["./bedclass-detail.component.css"],
})

/*export interface Sequence {
    id: number;
    name: string;
}
*/
export class BedclassDetailComponent implements OnInit {
  @ViewChild("facilitytypeDDL", { static: false })
  public facilityComponent: MatSelectComponent;
  @ViewChild("currencytypeDDL", { static: false })
  public currencyComponent: MatSelectComponent;

  @Input() bedclassId: string;
  @Output() closeModal = new EventEmitter<any>();
  item: BedclassModel;
  formGroup = new FormGroup({
    Code: new FormControl(null),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    minDepositAmount: new FormControl(null, Validators.pattern("^[0-9]+$")),
    sequenceNumber: new FormControl(null),
    depositCalculationPerDay: new FormControl(null),
    isPatientsFinancialBillingClass: new FormControl(null),
    facilityId: new FormControl("", Validators.required),
    currencyId: new FormControl(null),
    dailyBedCharge: new FormControl(null),
    dailyConsumable: new FormControl(null),
    hourlyCharges: new FormControl(null),
    depositAmountPerDay: new FormControl(null, Validators.pattern("^[0-9]+$")),
  });
  ShowFilter = true;
  showAll = true;
  dropdownSettings: IDropdownSettings = {};
  sequenceList: any = [
    { id: 1, name: "1", displayName: "1" },
    { id: 2, name: "2", displayName: "2" },
    { id: 3, name: "3", displayName: "3" },
    { id: 4, name: "4", displayName: "4" },
    { id: 5, name: "5", displayName: "5" },
    { id: 6, name: "6", displayName: "6" },
    { id: 7, name: "7", displayName: "7" },
    { id: 8, name: "8", displayName: "8" },
    { id: 9, name: "9", displayName: "9" },
    { id: 10, name: "10", displayName: "10" },
  ];
  module: string = "BEDCLASS";
  submitted = false;
  depositCalculationdisabled: boolean = true;

  BaseCurrencyTypeData: CommonDropdownModel[] = [];
  constructor(
    private bedclassService: BedclassService,
    private formValidationService: FormValidationService,
    private sharedService: SharedService,
    public modalService: NgbModal,
    public translationService: ResourceTranslationService,
  ) {}

  ngOnInit() {
    if (!this.item) {
      this.item = new BedclassModel();
      this.item.status = "ACTIVE";
    }

    if (this.bedclassId) {
      this.item.id = this.bedclassId;
    }

    this.sharedService
      .getfacilitylist("", "id,locationid,displayname")
      .then((response: any) => {
        this.facilityComponent.setDataSource(response.value);
      });

    this.sharedService.getcurrencylist("", "").then((response: any) => {
      this.BaseCurrencyTypeData = response.value;
      this.currencyComponent.setDataSource(response.value);
    });

    var id = this.item.id;
    if (id) {
      this.bedclassService.getBedclass(id).then((response) => {
        this.item = response;
        console.log(this.item.depositCalculationPerDay);
        if (this.item.depositCalculationPerDay) {
          this.depositCalculationdisabled = false;
        } else {
          this.depositCalculationdisabled = true;
        }
      });
    } else {
      this.item = new BedclassModel();
      this.item.status = "ACTIVE";
    }
  }

  oncheckClick(field) {
    if (field === "isPatientsFinancialBillingClass") {
      this.item.isPatientsFinancialBillingClass =
        !this.item.isPatientsFinancialBillingClass;
    } else if (field === "dailyBedCharge") {
      this.item.dailyBedCharge = !this.item.dailyBedCharge;
    } else if (field === "dailyConsumable") {
      this.item.dailyConsumable = !this.item.dailyConsumable;
    } else if (field === "hourlyCharges") {
      this.item.hourlyCharges = !this.item.hourlyCharges;
    }
  }

  get f() {
    return this.formGroup.controls;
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
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if (this.formGroup.invalid) {
        (buttonElement as HTMLElement).removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }
      if (this.item.id) {
        this.bedclassService.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.updated"),
            );
            (buttonElement as HTMLElement).removeAttribute("disabled");
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (buttonElement as HTMLElement).removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      } else {
        this.bedclassService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.recordsave"),
            );
            (buttonElement as HTMLElement).removeAttribute("disabled");
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (buttonElement as HTMLElement).removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      }
    } catch (error) {
      (buttonElement as HTMLElement).removeAttribute("disabled");
    }
  }

  onDepositCalculationChange(event) {
    this.item.depositCalculationPerDay = !this.item.depositCalculationPerDay;
    event.isexception = !event.isexception;

    if (event.isexception) {
      this.depositCalculationdisabled = false;
    } else {
      this.depositCalculationdisabled = true;
    }

    this.formGroup.updateValueAndValidity();
  }

  onBackClick() {
    this.backToList();
  }

  dissmissModal() {
    this.modalService.dismissAll();
  }

  private backToList() {
    this.closeModal.emit();
  }

  addvalues() {
    return name;
  }

  selectChangeHandler(event) {
    this.item.sequenceNumber = event;
  }

  onItemSelect(item: any) {}

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onbaseCurrencyIdSelection(event) {
    this.item.currencyId = event;
  }

  onFacilityIdSelection(event) {
    this.item.facilityId = event;
    this.item.currencyId = "00000000-0000-0000-0000-000000000000";
    if ((event && event == "00000000-0000-0000-0000-000000000000") || !event) {
      this.formGroup.controls["facilityId"].setErrors({ required: true });
      this.formGroup.controls["currencyId"].setErrors({ required: true });
      this.formGroup.updateValueAndValidity();
      this.formGroup.markAllAsTouched();
    }
    if (this.item.facilityId) this.getBaseCurrency(this.item.facilityId);
  }

  getBaseCurrency(facilityId) {
    this.sharedService
      .getfacilitylist(
        "id eq " + facilityId,
        "displayName,id,name,baseCurrencyid",
      )
      .then((response: any) => {
        if (this.BaseCurrencyTypeData && response.value[0]) {
          var getCurrency = this.BaseCurrencyTypeData.find(
            (x) => x.id === response.value[0].basecurrencyid,
          );
          if (getCurrency) {
            this.item.currencyId = getCurrency.id;
          }
        }
      });
  }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      const modals = document.querySelectorAll('.modal');
      if (modals.length > 0) {
        const lastModal = modals[modals.length - 1];
        const closeButton = lastModal.querySelector('button.close') as HTMLElement;
        if (closeButton) {
          closeButton.click();
        } else {
          this.onBackClick();
        }
      } else {
        this.onBackClick();
      }
    } else if (event.ctrlKey && event.key.toLowerCase() === "s") {
      event.preventDefault();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setTimeout(() => {
        const modals = document.querySelectorAll('.modal');
        let saveButton: HTMLElement = null;
        if (modals.length > 0) {
          const lastModal = modals[modals.length - 1];
          saveButton = lastModal.querySelector('button[type="submit"]') as HTMLElement;
        }
        if (!saveButton) {
          saveButton = document.querySelector('button[type="submit"]') as HTMLElement;
        }
        if (saveButton && !saveButton.hasAttribute('disabled')) {
          this.formGroup.markAllAsTouched();
          this.formGroup.updateValueAndValidity();
          const mockEvent = { target: saveButton, srcElement: saveButton };
          this.save(mockEvent);
        }
      }, 50);
    } else if (event.altKey && event.key === "s") {
      event.preventDefault();
      const modals = document.querySelectorAll('.modal');
      let saveButton: HTMLElement = null;
      if (modals.length > 0) {
        const lastModal = modals[modals.length - 1];
        saveButton = lastModal.querySelector('button[type="submit"]') as HTMLElement;
      }
      if (!saveButton) {
        saveButton = document.querySelector('button[type="submit"]') as HTMLElement;
      }
      if (saveButton) {
        saveButton.click();
      }
    } else if (event.altKey && event.shiftKey && event.key === "X") {
      event.preventDefault();
      this.onBackClick();
    }
  }
}

import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { StockConsumptionModel } from "../../models/stock-consumption-model";
import { SharedService } from "../../services/shared.service";
import { StockConsumptionService } from "../../services/stockconsumption-service";
import { StockConsumptionItemComponent } from "./stock-consumption-item/stock-consumption-item.component";

@Component({
  selector: "invt-stock-consumption-detail",
  templateUrl: "./stock-consumption-detail.component.html",
  styleUrls: ["./stock-consumption-detail.component.css"],
})
export class StockConsumptionDetailComponent implements OnInit {
  @Input() tableListName: string = "Stock-Consumption-Detail-list";
  @ViewChild("storelist", { static: false })
  public StoreComponent: MatSelectComponent;
  @ViewChild("documentstatus", { static: false })
  public DocumentComponent: MatSelectComponent;
  private itemListComponent: StockConsumptionItemComponent;
  @ViewChild("itemDetail") set objectiveSearchcontent(
    content: StockConsumptionItemComponent
  ) {
    if (content && !this.itemListComponent) {
      this.itemListComponent = content;
    }
  }

  formGroup: FormGroup;
  item: StockConsumptionModel = new StockConsumptionModel();

  module = "STOCKCONSUMPTION";
  submitted: boolean = false;
  employeeData: any;
  storeData: any;
  departmentData: any;
  tamount: number = 0;
  showSubmitButton: boolean = true;

  constructor(
    private sharedService: SharedService,
    public stockConsumptionService: StockConsumptionService,
    private router: Router,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public common: CommonMethod
  ) {
    this.stockConsumptionService.itemInfoDetails.subscribe((value) => {
      this.addItemToConsumption(value);
    });
    this.stockConsumptionService.deletePurchaseItem.subscribe((value) => {
      this.deleteItemToConsumption(value);
    });
  }

  ngOnInit(): void {
    //if(this.item.id) {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.showSubmitButton = false;
        this.stockConsumptionService
          .getConsumptionData(id)
          .then((response: any) => {
            this.item = response;
            this.item.stockConsumptionDetail = response.stockconsumptiondetail;
            this.itemListComponent.setItem(response.stockconsumptiondetail);
          });
      } else {
        this.item.stockConsumptionDetail = [];
      }
    });

    this.BindFormgroup();
    this.item.documentDate = new Date();
    this.item.documentStatus = "DOCUMENTAPPROVED";
    this.formGroup.controls["documentDate"].disable();
    this.item.consumptionBy = this.common.getTokenValue("UserId");
    this.BindMasterData();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod("DocumentStatus"),
        this.sharedService.getUser(this.item.consumptionBy),
        this.sharedService.getUserPreference(this.item.consumptionBy),
      ]).then(function (response: any) {
        current.DocumentComponent.setDataSource(response[0]);
        if (!current.formGroup.get('documentStatus')?.value) {
          current.formGroup.patchValue({ documentStatus: current.item.documentStatus });
        }
        current.employeeData = response[1];
        current.item.consumptionByName = current.employeeData.name;
        if (response[2] && response[2].facilityId) {
          current.item.facilityId = response[2].facilityId;
          current.sharedService
            .getStoreMaster(
              "storeType ne 'INTRANSITSTORE' and facilityId eq " +
                current.item.facilityId,
              ""
            )
            .then((storeresponse: any) => {
              current.StoreComponent.setDataSource(storeresponse.value);
              current.storeData = storeresponse.value;
            });
          current.sharedService
            .getDepartmentList(
              "facilityId eq " + current.item.facilityId,
              "id,name,displayName,facilityId"
            )
            .then((departresponse: any) => {
              current.departmentData = departresponse.value;
            });
        }
        if (response[2] && response[2].storeId) {
          current.item.storeId = response[2].storeId;
        }
        if (response[2] && response[2].departmentId) {
          current.item.departmentId = response[2].departmentId;
        }
        resolve();
      });
    });
  }

  BindFormgroup() {
    this.formGroup = new FormGroup({
      Code: new FormControl(""),
      documentDate: new FormControl(""),
      documentStatus: new FormControl("", Validators.required),
      storeId: new FormControl("", Validators.required),
      departmentId: new FormControl("", Validators.required),
      consumptionBy: new FormControl(""),
      remarks: new FormControl(null),
    });
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onStatus(event) {
    this.item.documentStatus = event;
  }

  onDateChange(datevalue, fieldName) {}

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onDepartChange(event) {
    this.item.departmentId = event;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  onStoreSelection(event) {
    this.item.storeId = event;
  }

  addItemToConsumption(data) {
    var editindex = this.item.stockConsumptionDetail.findIndex(
      (x) => x == data
    );
    if (editindex >= 0) {
      this.item.stockConsumptionDetail[editindex] = data;
    } else {
      this.item["stockConsumptionDetail"].push(data);
    }
    this.item.stockConsumptionDetail.forEach((element) => {
      this.item.totalAmount += element.amount;
    });
    //this.adjustmentTypeDisable = true;*/
  }

  deleteItemToConsumption(index) {
    if (this.item.stockConsumptionDetail.length > 0) {
      /*this.item.consumptionItemDetail.forEach(element => {
        this.item.adjustmentValue += Number(element.adjustmentAmount)
      });*/
    } else {
      //this.adjustmentTypeDisable = false;
      //this.item.adjustmentValue = 0;
    }
  }

  onBackClick() {
    this.router.navigate(["inventory/stockconsumption"]);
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

    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if (this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute("disabled");
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }

    if (this.item.stockConsumptionDetail.length == 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.ItemRequired")
      );
      (button as HTMLElement).removeAttribute("disabled");
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }

    this.item.stockConsumptionDetail.forEach((element) => {
      this.tamount += element.amount;
    });
    this.item.totalAmount = this.tamount;
    this.item.roundOfAmount = 0;

    if (this.item.id) {
      this.stockConsumptionService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute("disabled");
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.stockConsumptionService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (button as HTMLElement).removeAttribute("disabled");
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  @HostListener('document:keydown.control.s', ['$event'])
  handleSaveShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.save({ target: document.createElement('button') });
  }

  @HostListener('document:keydown.escape', ['$event'])
  @HostListener('document:keydown.alt.shift.x', ['$event'])
  handleCancelShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.onBackClick();
  }
}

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
import { SharedService } from "../../../services/shared.service";
import { StockConsumptionRequestItemDetailComponent } from "./stock-consumption-request-item-detail/stock-consumption-request-item-detail.component";
import { StockConsumptionRequestModel } from "../../../models/stock-consumption-request-model";
import { StockConsumptionRequestService } from "../../../services/stockconsumption-request-service.";

@Component({
  selector: "invt-stock-consumption-request-detail",
  templateUrl: "./stock-consumption-request-detail.component.html",
  styleUrls: ["./stock-consumption-request-detail.component.css"],
})
export class StockConsumptionRequestDetailComponent implements OnInit {
  @Input() tableListName: string = "Stock-Consumption-Request-detail-list";
  @ViewChild("storelist", { static: false })
  public StoreComponent: MatSelectComponent;
  @ViewChild("documentstatus", { static: false })
  public DocumentComponent: MatSelectComponent;
  private itemListComponent: StockConsumptionRequestItemDetailComponent;
  @ViewChild("itemDetail") set objectiveSearchcontent(
    content: StockConsumptionRequestItemDetailComponent
  ) {
    if (content && !this.itemListComponent) {
      this.itemListComponent = content;
    }
  }

  formGroup: FormGroup;
  item: StockConsumptionRequestModel = new StockConsumptionRequestModel();

  module = "STOCKCONSUMPTIONREQUEST";
  submitted: boolean = false;
  employeeData: any;
  storeData: any;
  departmentData: any;
  tamount: number = 0;
  showSubmitButton: boolean = true;
  isEdit: boolean = false;

  constructor(
    private sharedService: SharedService,
    public stockConsumptionRequestService: StockConsumptionRequestService,
    private router: Router,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public common: CommonMethod
  ) {
    this.stockConsumptionRequestService.itemInfoDetails.subscribe((value) => {
      this.addItemToConsumption(value);
    });
    this.stockConsumptionRequestService.deletePurchaseItem.subscribe(
      (value) => {
        this.deleteItemToConsumption(value);
      }
    );
  }

  ngOnInit() {
    //if(this.item.id) {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.showSubmitButton = params["isEdit"] == "true" ? true : false;
        this.isEdit = params["isEdit"] == "true" ? true : false;
        this.stockConsumptionRequestService
          .getConsumptionData(id)
          .then((response: any) => {
            this.item = response;
            this.item.stockconsumptionrequestdetail =
              response.stockconsumptionrequestdetail;
            if (
              this.isEdit &&
              this.item.documentStatus == "DOCUMENTSUBMITTED"
            ) {
              this.item.documentStatus = "DOCUMENTAPPROVED";
            }
            this.itemListComponent?.setItem(
              response.stockconsumptionrequestdetail
            );
            this.item.consumptionByName =
              this.employeeData && this.employeeData.name
                ? this.employeeData.name
                : "";
          });
      } else {
        this.item.stockconsumptionrequestdetail = [];
      }
    });

    this.BindFormgroup();
    this.item.documentDate = new Date();
    this.item.documentStatus = "DOCUMENTSUBMITTED";
    this.formGroup.controls["documentDate"].disable();
    this.item.createdBy = this.common.getTokenValue("UserId");
    this.BindMasterData();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod(
          "StockConsumptionDocumentStatus"
        ),
        this.sharedService.getUser(this.item.createdBy),
        this.sharedService.getUserPreference(this.item.createdBy),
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
      consumptionByName: new FormControl(""),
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
    var editindex = this.item.stockconsumptionrequestdetail.findIndex(
      (x) => x == data
    );
    if (editindex >= 0) {
      this.item.stockconsumptionrequestdetail[editindex] = data;
    } else {
      this.item["stockConsumptionDetail"].push(data);
    }
    // this.item.stockconsumptionrequestdetail.forEach(element => {
    //   this.item.totalAmount += element.amount
    // });
    //this.adjustmentTypeDisable = true;*/
  }

  deleteItemToConsumption(index) {
    if (this.item.stockconsumptionrequestdetail.length > 0) {
      /*this.item.consumptionItemDetail.forEach(element => {
        this.item.adjustmentValue += Number(element.adjustmentAmount)
      });*/
    } else {
      //this.adjustmentTypeDisable = false;
      //this.item.adjustmentValue = 0;
    }
  }

  onBackClick() {
    this.router.navigate(["inventory/stockconsumptionrequest"]);
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    // let button = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    // button.setAttribute('disabled', true);

    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if (this.formGroup.invalid) {
      // (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }

    if (this.item.stockconsumptionrequestdetail.length == 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.ItemRequired")
      );
      // (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }

    // this.item.stockconsumptionrequestdetail.forEach(element => {
    //   this.tamount += element.amount
    // });
    // this.item.totalAmount = this.tamount;
    this.item.roundOfAmount = 0;
    if (
      this.isEdit &&
      this.item.stockconsumptionrequestdetail.length > 0 &&
      this.item.stockconsumptionrequestdetail.some(
        (x) => x.itemRequestStatus == "PENDING"
      )
    ) {
      this.item.documentStatus = "DOCUMENTPARTIALAPPROVED";
    }

    if (
      this.isEdit &&
      this.item.stockconsumptionrequestdetail.length > 0 &&
      !this.item.stockconsumptionrequestdetail.some(
        (x) => x.itemRequestStatus == "PENDING"
      )
    ) {
      this.item.documentStatus = "DOCUMENTAPPROVED";
    }

    if (this.item.id) {
      this.stockConsumptionRequestService.update(this.item).then(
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
      this.stockConsumptionRequestService.create(this.item).then(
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

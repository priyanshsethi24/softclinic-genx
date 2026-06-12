import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonDropdownModel, CommonMethod, FormValidationService, InlineEditableTableComponent, ModeOfPayment, PaymentService, RegexModel, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../services/shared.service';
import { ClaimSettlementModel, SettlementClaimDetailsModel } from '../../models/claim-settlement-model';
import { ClaimService } from '../../services/claim.service';
import { DatePipe } from '@angular/common';
import { InsuranceRegistrationService } from '../../services/insurance-registration.service';
import { Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter, switchMap, tap } from 'rxjs/operators';
import { Subject } from '@microsoft/signalr';
import { Router } from '@angular/router';

@Component({
  selector: 'ins-claim-settlement',
  templateUrl: './claim-settlement.component.html',
  styleUrls: ['./claim-settlement.component.scss']
})
export class ClaimSettlementComponent implements OnInit {
  @ViewChild("ClaimDetailsTable", { static: true })
  public ClaimDetailsTableComponent: InlineEditableTableComponent;

  claimSettlementFromGroup = new FormGroup({
    OrganizationName: new FormControl(null),
    Facility: new FormControl(null),
    TotalAmount: new FormControl(null),
    TdsPercentage: new FormControl(null),
  })

  chequeformGroup: FormGroup;
  eWalletformGroup: FormGroup;

  organizationsTypeData: CommonDropdownModel[] = [];
  facilityData: any;
  claimSettlementModel: ClaimSettlementModel = new ClaimSettlementModel();
  SettlementClaimDetailsModelList: SettlementClaimDetailsModel[] = new Array<SettlementClaimDetailsModel>();
  ptrn: RegexModel = new RegexModel();
  itemPayment: ModeOfPayment = new ModeOfPayment();
  currencyData: CommonDropdownModel[] = [];
  ewalletType: CommonDropdownModel[] = [];
  setPhoneNo: any;
  submitted = false;
  matTabIndex: number = 0;
  tapIndex: number = 0;
  bankData: CommonDropdownModel[] = [];

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;
  displaybankName: string = "";
  disableSaveButton: boolean = false;
  setCurrencyId: string;
  disableShowButton: boolean = false;

  formGroup = new FormGroup({
    totalAmount: new FormControl({ value: 0, disabled: true }),
    toBeCollected: new FormControl({ value: 0, disabled: true }, Validators.required),
    TotalBillAmount: new FormControl({ value: 0, disabled: true }),
    chequeformGroup: new FormGroup({
      currencyId: new FormControl("", Validators.required),
      baseCurrencyId: new FormControl(null),
      receivedAmount: new FormControl("", [Validators.required, Validators.minLength(0), Validators.maxLength(12), Validators.min(1)]),
      bankName: new FormControl("", Validators.required),
      chequeDate: new FormControl("", Validators.required),
      chequeNumber: new FormControl("", [Validators.required, Validators.minLength(0), Validators.maxLength(12)]),
      drawername: new FormControl("", [Validators.minLength(0), Validators.maxLength(20)])
    }),
    eWalletformGroup: new FormGroup({
      currencyId: new FormControl("", Validators.required),
      baseCurrencyId: new FormControl(null),
      receivedAmount: new FormControl("", [Validators.required, Validators.minLength(0), Validators.maxLength(12), Validators.min(0), Validators.min(1)]),
      WalletType: new FormControl("", Validators.required),
      phoneNumber: new FormControl("", [Validators.required, Validators.pattern(this.ptrn.mobile), Validators.minLength(4), Validators.maxLength(15)]),
      paidDate: new FormControl("", Validators.required),
      authorizationNo: new FormControl("", [Validators.required, Validators.minLength(0), Validators.maxLength(15)])
    })
  });

  get cardFC() {
    var cardFG = this.formGroup.get("cardformGroup") as FormGroup;
    return cardFG.controls;
  }

  constructor(private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public sharedService: SharedService,
    public claimService: ClaimService,
    public insuranceRegistrationService: InsuranceRegistrationService,
    public common: CommonMethod,
    public datepipe: DatePipe,
    public paymentService: PaymentService,
    private router: Router) { }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      this.save();
    } else if (event.code === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onBackClick();
    }
  }

  ngOnInit(): void {
    this.bindSelectBox();
    this.chequeformGroup = this.formGroup.get("chequeformGroup") as FormGroup;
    this.eWalletformGroup = this.formGroup.get("eWalletformGroup") as FormGroup;

    // When facility is chosen, `fControl` may update before `facilityData` is loaded;
    // re-run currency default once the list exists (see `onFacilityListLoaded`).
    this.claimSettlementFromGroup.controls["Facility"].valueChanges
      .pipe(distinctUntilChanged(), filter((fid) => !!fid))
      .subscribe((facilityId) => {
        this.selectFacilityData(facilityId);
      });

    this.paymentService.getewallettypelist().then((response) => {
      this.ewalletType = response;
    });
    this.paymentService.getcurrencylist().then((response: any) => {
      this.currencyData = this.normalizeCurrencyListResponse(response);
      this.patchPaymentCurrencyControls();
    });

    this.sharedService
      .getFacilityList("", "basecurrencyId,displayName,id,name")
      .then((facilityResponse: any) => {
        this.onFacilityListLoaded(facilityResponse);
      });
  }

  private bindSelectBox() {
    this.sharedService.getorganizations("", "*").then((response: any) => {
      this.organizationsTypeData = response.value.filter(org => !org.baseRateOrganization);
    });
  }

  organizationNameSelection(event) {
    this.claimSettlementModel.organizationId = event;
  }

  selectFacilityData(id) {
    this.claimSettlementModel.facilityId = id;

    var obj = this.facilityData?.find(
      (x) => x.id == this.claimSettlementModel.facilityId
    );
    if (obj) {
      const baseCurrencyId = this.resolveFacilityBaseCurrencyId(obj);
      if (baseCurrencyId) {
        this.setCurrencyId = baseCurrencyId;
        this.itemPayment.baseCurrencyId = this.setCurrencyId;
        this.itemPayment.currencyId = this.setCurrencyId;
        this.patchPaymentCurrencyControls();
      }
    }
  }

  private onFacilityListLoaded(facilityResponse: any): void {
    this.facilityData = this.normalizeODataValueArray(facilityResponse);
    const fid =
      this.claimSettlementFromGroup?.controls?.["Facility"]?.value ??
      this.claimSettlementModel?.facilityId;
    if (fid) {
      this.selectFacilityData(fid);
    }
  }

  private normalizeODataValueArray(response: any): any[] {
    if (Array.isArray(response)) {
      return response;
    }
    if (response?.value && Array.isArray(response.value)) {
      return response.value;
    }
    return [];
  }

  /** OData / JSON casing for facility base currency varies; some APIs nest the currency object. */
  private resolveFacilityBaseCurrencyId(facility: any): string | null {
    if (!facility || typeof facility !== "object") {
      return null;
    }
    const nested =
      facility.baseCurrency ??
      facility.BaseCurrency ??
      facility.baseCurrencyNavigation ??
      facility.BaseCurrencyNavigation;
    if (nested && typeof nested === "object") {
      const nid = nested.id ?? nested.Id;
      if (nid != null && nid !== "") {
        return String(nid);
      }
    }
    if (typeof nested === "string" && nested !== "") {
      return nested;
    }
    const key = Object.keys(facility).find((k) => {
      const kl = k.toLowerCase();
      return (
        kl === "basecurrencyid" ||
        kl === "defaultcurrencyid" ||
        kl === "basecurrencymasterid"
      );
    });
    if (!key) {
      return null;
    }
    const raw = facility[key];
    if (raw == null || raw === "") {
      return null;
    }
    return String(raw);
  }

  /** `getcurrencylist` may return OData `{ value }` or a raw array; normalize `id` / labels for `gc-mat-select`. */
  private normalizeCurrencyListResponse(response: any): CommonDropdownModel[] {
    const arr = this.normalizeODataValueArray(response);
    return arr.map((c: any) => {
      const id = c?.id ?? c?.Id ?? c?.currencyId ?? c?.CurrencyId;
      const displayName =
        c?.displayName ?? c?.DisplayName ?? c?.name ?? c?.Name ?? "";
      const name = c?.name ?? c?.Name ?? displayName;
      return { ...c, id, name, displayName } as CommonDropdownModel;
    });
  }

  /** Use the exact `id` shape from `currencyData` so mat-option values match `fControl`. */
  private resolveCurrencyIdForMatSelect(preferredId: string | null): string | null {
    if (preferredId == null || preferredId === "") {
      return null;
    }
    const want = String(preferredId).trim().toLowerCase();
    if (!this.currencyData?.length) {
      return String(preferredId);
    }
    const hit = this.currencyData.find(
      (c: any) =>
        c != null &&
        String(c.id ?? "")
          .trim()
          .toLowerCase() === want,
    );
    if (hit?.id == null) {
      return String(preferredId);
    }
    return typeof hit.id === "string" ? hit.id : String(hit.id);
  }

  /**
   * Currency dropdowns use `fControl`; defaults on `itemPayment` must be written
   * into the cheque / eWallet nested FormGroups (same pattern as payment-mode).
   */
  private patchPaymentCurrencyControls(): void {
    if (!this.chequeformGroup || !this.eWalletformGroup) {
      return;
    }
    const rawCid = this.itemPayment?.currencyId ?? this.setCurrencyId;
    const rawBid = this.itemPayment?.baseCurrencyId ?? this.setCurrencyId;
    const cid = this.resolveCurrencyIdForMatSelect(
      rawCid != null && rawCid !== "" ? String(rawCid) : null,
    );
    const bid = this.resolveCurrencyIdForMatSelect(
      rawBid != null && rawBid !== "" ? String(rawBid) : null,
    );
    if (!cid) {
      return;
    }
    const apply = () => {
      this.itemPayment.currencyId = cid;
      if (bid != null && bid !== "") {
        this.itemPayment.baseCurrencyId = bid;
      }
      this.chequeformGroup.controls["currencyId"]?.setValue(cid, {
        emitEvent: false,
      });
      this.eWalletformGroup.controls["currencyId"]?.setValue(cid, {
        emitEvent: false,
      });
      if (bid != null && bid !== "") {
        this.chequeformGroup.controls["baseCurrencyId"]?.setValue(bid, {
          emitEvent: false,
        });
        this.eWalletformGroup.controls["baseCurrencyId"]?.setValue(bid, {
          emitEvent: false,
        });
      }
    };
    apply();
    // Mat-select options can bind one tick after `currencyData` updates; re-apply once.
    setTimeout(() => apply(), 0);
  }

  show(event) {
    this.disableShowButton = true;
    if(!this.claimSettlementFromGroup.valid) {
      return;
    }

    // Reset the list and the table data source
    this.SettlementClaimDetailsModelList = [];
    this.ClaimDetailsTableComponent.dataSource.data = [];

    this.claimService.getClaimByOrgnizationId(this.claimSettlementModel.organizationId, this.claimSettlementModel.facilityId).then(async (response: any) => {
      if (!(response.length > 0)) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("ClaimSettlement.ClaimDoesNotApprove")
        );
        return;
      }
      var settlementId = response.flatMap(item => item.claimDetails).map(claimDetail => claimDetail.settlementId);
      var settlementData = await this.sharedService.getSettlementDataByIds(settlementId);

      if (!(settlementData.length > 0)) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("ClaimSettlement.NotClaimSettlementPening")
        );
        return;
      }
      const validSettlementIds = new Set(settlementData.map(item => item.id));
      const filteredData = response
        .map(item => ({
          ...item,
          claimDetails: item.claimDetails.filter(detail =>
            validSettlementIds.has(detail.settlementId)
          ),
        })).filter(item => item.claimDetails.length);

      for(let index = 0; index < filteredData.length; index++) {
        const element = filteredData[index];
        var registrationRes = await this.insuranceRegistrationService.getInsuranceRegistration(element.insuranceRegistrationId);
        var patientRes = await this.sharedService.getPatientregistrationById(element.patientId);

        var settlementClaimDetailsModel = new SettlementClaimDetailsModel();
        var claimDetails = element.claimDetails[0];
        settlementClaimDetailsModel.invoiceId = claimDetails.invoiceId;
        settlementClaimDetailsModel.settlementId = claimDetails.settlementId;
        settlementClaimDetailsModel.registrationNo = registrationRes.code;
        settlementClaimDetailsModel.claimNo = element.code;
        settlementClaimDetailsModel.ptnNo = patientRes.code;
        settlementClaimDetailsModel.name = `${patientRes.patregi.firstName} ${patientRes.patregi.middleName ? patientRes.patregi.middleName : ""} ${patientRes.patregi.lastName}`;
        settlementClaimDetailsModel.invoiceDate = claimDetails.invoiceDate;
        settlementClaimDetailsModel.invoiceDateDisplay = this.datepipe.transform(new Date(Date.parse(claimDetails.invoiceDate)), this.common.datepipeFormat);
        settlementClaimDetailsModel.billAmount = claimDetails.billAmount;
        settlementClaimDetailsModel.claimAmount = claimDetails.claimAmount + claimDetails.preClaimAmount;
        settlementClaimDetailsModel.tdsAmount = 0;
        settlementClaimDetailsModel.receiptAmount = 0;

        const settlement = settlementData.find(x => x.id === claimDetails.settlementId);
        const settledAmount = settlement?.settlementPayment.reduce(
          (sum, element) => sum + element.receivedAmount + (element.tdsAmount || 0),
          0
        ) || 0;

        settlementClaimDetailsModel.balAmount = Number(settlementClaimDetailsModel.billAmount) - settledAmount;

        this.SettlementClaimDetailsModelList.push(settlementClaimDetailsModel);
      }

      // Update the table data source
      // this.ClaimDetailsTableComponent.dataSource.data = this.SettlementClaimDetailsModelList;
      this.ClaimDetailsTableComponent.dataSource.data = [...this.SettlementClaimDetailsModelList];
      this.disableShowButton = false;
    });
  }

  onSelectAllCheckBox(isSelected: boolean) {
    this.ClaimDetailsTableComponent.dataSource.data.forEach((x) => (x.select = isSelected));
  }

  onSelectFilterCheckbox(event, row) {
    row.select = !row.select;
  }

  onChangeClaimAmount(event: any, row: any) {
    if(row.receiptAmount > row.balAmount) {
      row.tdsAmount = 0;
      row.receiptAmount = 0;

      this.formValidationService.showFailerToast(
        this.translationService.translate("ClaimSettlement.ReceivedAmountValidation")
      );
      return;
    }
    row.tdsAmount = (row.receiptAmount * this.claimSettlementModel.tdsPercentage) / 100;
    //row.claimAmount = 0;
  }

  onTextValueChange(field) {
    if (this.itemPayment)
      this.itemPayment[field.text] = field.value;
  }

  onTextValueChangeForClaim(field) {
    this.claimSettlementModel[field.text] = field.value;
  }

  oncurrencyIdSelectedChange(event) {
    this.itemPayment.currencyId = event;
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === 'chequeDate')
      this.itemPayment.chequeDate = datevalue;
    else if(fieldName === 'paidDate') {
      this.itemPayment.paidDate = datevalue;
    }
  }

  onewalletTypeIdSelectedChange(event) {
    this.itemPayment.eWalletType = event;
  }

  setPaymentMode(event) {
    if(event.index != this.tapIndex) {
      this.tapIndex = event.index;
      this.itemPayment = new ModeOfPayment();
      this.itemPayment.currencyId = this.setCurrencyId;
      this.itemPayment.baseCurrencyId = this.setCurrencyId;
      this.itemPayment.paidDate = new Date();
      this.submitted = false;
      this.itemPayment.phoneNumber = this.setPhoneNo;
      this.patchPaymentCurrencyControls();
      // this.itemPayment.paymentType = this.enumpaymentType[event.tab.textLabel];
      // this.itemPayment.receivedAmount = this.invoicePayment.toBeCollected;
      // this.itemPayment.displayreceivedamount = this._decimalPipe.transform(Number(this.itemPayment.receivedAmount), "1.2-2");
    }
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),

      tap(() => {
        this.bankData = [];
      }),
      switchMap(term => (term === '' || term.toString().length < 3) ? [] :
        this.BindMasterBankData(term).then((res) => {
          this.searching = false;
          this.searchFailed = true;

          if(this.bankData.length > 0) {
            this.searchFailed = false;
          }
          if(this.bankData.length == 0) {
            var buttonAdd = new CommonDropdownModel();
            buttonAdd.id = "ADDNEW";
            buttonAdd.displayName = "Add New +";
            buttonAdd.name = "Add New +";
            this.bankData.push(buttonAdd);
          }
          return this.bankData;
        })
      )
    );

  private BindMasterBankData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getbankFetchodata("(startswith(tolower((name)),tolower('" + term + "')) or contains(tolower((shortName)),tolower('" + term + "')))", "id,Code,name,shortName,displayName", true),
      ]).then(function (response) {
        current.bankData = response[0].value;
        resolve();
      });
    });
  }

  formatter(value: any) {
    if (value.id == "ADDNEW")
      return "";
    if (value.name)
      return value.name;
    return value;
  }

  bankOnchange(event, name) {
    if(event.item.id) {
      this.itemPayment.bankName = event.item.id;
      this.displaybankName = event.item.name;
    }
    if(event.item.id == "ADDNEW") {
      //this.addbank(name);
    }
  }

  getTab() {
    this.submitted = false;
    if(this.matTabIndex === 0) {
      this.itemPayment.paymentType = "Cheque";
    } else {
      this.itemPayment.paymentType = "Ewallet";
    }
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.getTab();
    if(this.matTabIndex === 0 && !this.chequeformGroup.valid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if(this.matTabIndex === 1 && !this.eWalletformGroup.valid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    var tableData = this.ClaimDetailsTableComponent.dataSource.data.filter(x => x.select == true);
    if (!(tableData.length > 0)) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("ClaimSettlement.ClaimDetailNotSelected")
      );
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    var totalAmountForSettle = 0;
    tableData.forEach(element => {
      totalAmountForSettle = Number(element.receiptAmount) + Number(totalAmountForSettle);
    });

    if(totalAmountForSettle != this.claimSettlementModel.totalAmount) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("ClaimSettlement.ClaimReceiptAmountNotMatch")
      );
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    this.claimSettlementModel.settlementClaimDetailsModel = tableData;
    this.claimSettlementModel.itemPayment = this.itemPayment;

    this.disableSaveButton = true;
    this.sharedService.claimSettlementPost(this.claimSettlementModel).then((response: any) => {
      this.formValidationService.showSuccessToast(
        this.translationService.translate("ClaimSettlement.ClaimSettlementSuccess")
      );
      window.location.reload();
    });
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard/home"]);
  }
}

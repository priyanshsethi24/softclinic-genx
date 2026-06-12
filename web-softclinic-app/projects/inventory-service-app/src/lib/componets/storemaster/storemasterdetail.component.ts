import { Component, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { CommonDropdownModel, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { Observable, of, Subject } from 'rxjs';
import { StoremasterModel } from '../../models/storemaster-model.model';
import { SharedService } from '../../services/shared.service';
import { StoremasterService } from '../../services/storemaster.service';
import { debounceTime, distinctUntilChanged, tap, switchMap, catchError, merge, map, filter } from 'rxjs/operators';
import { LocationService } from 'common-service-app';

@Component({
  selector: 'invt-storemasterdetail',
  templateUrl: './storemasterdetail.component.html',
  styleUrls: ['./storemasterdetail.component.css']
})
export class StoremasterdetailComponent implements OnInit {
  @ViewChild("FacilityList", { static: true })
  private FacilityListComponent: MatSelectComponent;
  @ViewChild("ParentStoreList", { static: true })
  private ParentStoreListComponent: MatSelectComponent;

  storeTypeList: CommonDropdownModel[] = [];
  storeStatusList: CommonDropdownModel[] = [];
  @Input() item: StoremasterModel;
  @Output() closeModal = new EventEmitter<any>();
  FacilityData: any = [];

  locationDataList: CommonDropdownModel[] = [];
  UOMData: CommonDropdownModel[] = [];
  ServiceGroupdata: CommonDropdownModel[] = [];
  Servicedata: any = [];
  searchFailed = false;
  selectedStoreName: string = "";
  isEnableName: boolean = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  disabledFacility: boolean = true;
  data: any;
  linkDisable: boolean = false;
  enableLink: boolean = false;
  UOMName: string;
  AccountCodeData: CommonDropdownModel[] = [];

  constructor(private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public storemasterService: StoremasterService,
    private locationService: LocationService,
    private sharedService: SharedService) { }

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    StoreName: new FormControl("", Validators.required),
    facilityId: new FormControl("", Validators.required),
    Status: new FormControl(null),
    ParentStore: new FormControl(null),
    StoreType: new FormControl(null),
    StoreStatus: new FormControl(null),
    StoreDescription: new FormControl(null),
    Length: new FormControl(null, Validators.pattern("^[0-9]+$")),
    Height: new FormControl(null, Validators.pattern("^[0-9]+$")),
    Width: new FormControl(null, Validators.pattern("^[0-9]+$")),
    UOM: new FormControl(null),
    BlockInactiveReason: new FormControl(null),
    GSTNo: new FormControl(null),
    DLNo: new FormControl(null),
    IpCreditIssue: new FormControl(""),
    ServiceGroupId: new FormControl(null),
    ServiceId: new FormControl(null),
    AccountCode: new FormControl(null)
  });

  submitted = false;
  module: string = "STOREMASTER";

  ngOnInit(): void {
    if(!this.item) {
      this.item = new StoremasterModel();
      this.item.status = "ACTIVE";
    }
    var id = this.item.id;
    this.sharedService.getAccountDetails("", "").then((res) => {
      this.AccountCodeData = res.value;
    })
    if(id) {
      this.isEnableName = true;
      this.storemasterService.getStoreMaster(id).then((response) => {
        this.item = response;
        this.selectedStoreName = this.item.storeName;
        this.BindFacilityData();
        this.BindParentStoreData();

        this.sharedService.getBaseUOMList("uomTypeId eq 'INVENTORYUOM' and id eq " + this.item.uom, "id,name,displayName", true).then((response1) => {
          this.UOMName = response1.value[0]['displayName'];
        });

        if(this.item.storeStatus == "BLOCKED") {
          this.linkDisable = true;
          var blockReason = document.getElementById("blockReason");
          blockReason.classList.remove('disabled-link');
          this.formGroup.get("BlockInactiveReason").setValidators([Validators.required]);
          this.formGroup.get("BlockInactiveReason").setErrors({ 'required': true });
        }
        if(this.item.ipCreditIssue) {
          this.formGroup.patchValue(
            {
              ServiceId: this.item.serviceTypeId,
              ServiceGroupId: this.item.serviceGroupId,
            },
            { emitEvent: false },
          );
        }
        this.formGroup.updateValueAndValidity();

      });


    }
    else {
      this.item = new StoremasterModel();
      this.item.status = "ACTIVE";
      this.isEnableName = false;
      this.item.storeStatus = "FREE";
      this.item.storeType = "GENERALSTORE";
      // Bind defaults to reactive form so selects show correct initial value.
      this.formGroup.controls["StoreStatus"].setValue(this.item.storeStatus);
      this.formGroup.controls["StoreType"].setValue(this.item.storeType);
    }

    this.bindDropdownlist();

  }

  private bindDropdownlist() {
    this.sharedService.getFacilityList("", "id,locationid,displayname").then((response: any) => {
      this.FacilityData = response.value;
    });

    this.sharedService.getLocationListExpan("locationtypeId  eq 'STORE' and inventorystorageunitattched eq true", "id,name,displayName,locationtypeId", false).then((response: any) => {
      this.locationDataList = response.value;
    });

    this.storemasterService.fetch_Enum("StoreType").then((response) => {
      this.storeTypeList = response;
    });

    this.storemasterService.fetch_Enum("StoreStatus").then((response) => {
      this.storeStatusList = response;
    });

    this.sharedService.getServicesfetchOdata("type eq 'servicegroup'", "")
      .then((response: any) => {
        this.ServiceGroupdata = response.value;
      });
    let medicineConsumablesId = "3dbc8959-ec92-4837-a308-7fd8c2c74260"
    this.sharedService.getServicesfetchOdata("serviceTypeId eq " + medicineConsumablesId, "id,name,displayName,serviceGroupId")
      .then((response: any) => {
        this.Servicedata = response.value;
      });

    /*this.sharedService.getDurationUOMList("", "").then((response: any) => {
      response.value.forEach(element => {
        element.displayName = element.name;
      });
      this.UOMData = response.value;
    });*/

  }

  BindFacilityData() {
    this.FacilityListComponent.clear();
    this.locationService.getSuperParentLocation("FACILITY", this.item.locationId)
      .then((responseFacility) => {
        const _facilityData = this.FacilityData.filter(
          (x) => x.locationId === responseFacility.id
        );
        if(_facilityData && _facilityData.length > 0) {
          this.FacilityListComponent.setDataSource(this.FacilityData);
          this.item.facilityId = _facilityData[0].id;
          this.FacilityListComponent.selected = _facilityData[0].id;
        }
      });
  }

  BindParentStoreData() {
    this.ParentStoreListComponent.clear();
    this.locationService.getSuperParentLocation("STORE", this.item.locationId)
      .then((responseStore: any) => {
        const data = this.locationDataList.filter(
          (x) => x.id === responseStore.parentId
        );
        if(data.length > 0) {
          this.ParentStoreListComponent.setDataSource(this.locationDataList);
          this.item.parentStoreId = data[0].id;
          this.ParentStoreListComponent.selected = data[0].id;
        }
      });
  }

  onIpCreditIssueChange(event) {
    this.item.ipCreditIssue = !this.item.ipCreditIssue
    if(this.item.ipCreditIssue === false) {
      this.item.serviceTypeId = null;
      this.item.serviceGroupId = null;
    }
  }

  onaccountCodeSelection(event) {
    this.item.accountCode = event.id;
  }

  onserviceGroupIdSelection(event) {
  }

  onserviceIdSelection(event) {
    this.item.serviceTypeId = event;
    const svc = this.Servicedata.find((x) => x.id == event);
    this.item.serviceGroupId = svc ? svc.serviceGroupId : null;
    this.formGroup.patchValue(
      {
        ServiceId: this.item.serviceTypeId,
        ServiceGroupId: this.item.serviceGroupId,
      },
      { emitEvent: false },
    );
  }

  onUomSelection(event) {
    this.item.uom = event.item.id;
  }

  onTextValueChange(field) {
    this.item.width = field.value;
  }

  onBlockInactiveReasonChange(field) {
    this.item.blockInactiveReason = field.value;
  }


  onCodeChange(code) {
    this.item.code = code;
  }
  onTextValueLengthChange(field) {
    this.item.length = field.value;
  }
  onTextValueHeightChange(field) {
    this.item.height = field.value;
  }

  onParentStoreSelection(event) {
    this.item.parentStoreId = event;
  }

  onstoreTypeSelection(event) {
    this.item.storeType = event;
  }

  onTextDataValueChange(field) {
    this.item[field.text] = field.value;
  }

  onstoreStatusSelection(event) {
    this.item.storeStatus = event;
    if(event == "BLOCKED") {
      this.enableLink = true;
      //var blockReason = document.getElementById("blockReason");
      //blockReason.classList.remove('disabled-link');

      this.formGroup.get("BlockInactiveReason").setValidators([Validators.required]);
      this.formGroup.get("BlockInactiveReason").setErrors({ 'required': true });
    } else {
      this.enableLink = false;
      var blockReason = document.getElementById("blockReason");
      blockReason.classList.add('disabled-link');
      this.linkDisable = false;
      this.formGroup.get("BlockInactiveReason").setValidators(null);
      this.formGroup.get("BlockInactiveReason").setErrors(null);
    }
    this.formGroup.updateValueAndValidity();
  }


  oncheckClick(field) {
    this.item.storeGroup = field;
  }

  oncheckInClick(event) {
    if(event.checked == false) {
      this.item.allowInFlag = false;
    } else {
      this.item.allowInFlag = true;
    }
  }

  oncheckOutClick(event) {
    if(event.checked == false) {
      this.item.allowOutFlag = false;
    } else {
      this.item.allowOutFlag = true;
    }
  }

  onGroupCheck(event) {
    if(event.checked == false) {
      this.item.storeGroup = false;
    } else {
      this.item.storeGroup = true;
    }
  }

  public onStoreNamechange(event) {
    this.item.storeName = event.item.name;
    this.item.locationId = event.item.id;
    this.selectedStoreName = event.item.name;
    this.locationService.getLocation(this.item.locationId).then((responseLocation) => {
      this.item.code = responseLocation.code;
    });
    this.BindFacilityData();
    this.BindParentStoreData();
  }

  onfacilityIdSelection(event) {
    this.item.facilityId = event;
  }

  onBackClick() {
    this.backToList();
  }


  onStatusChange(status) {
    this.item.status = status;
  }

  onTextAreaValueChange(field) {
    this.item.storeDescription = field.value;
  }
  backToList() {
    this.closeModal.emit();
  }

  onFacilitySelection(event) {
    this.item.facilityId = event;
    if (((event && event == "00000000-0000-0000-0000-000000000000") || !event)) {
      this.formGroup.controls["facilityId"].setErrors({ 'required': true });
      this.formGroup.updateValueAndValidity();
      this.formGroup.markAllAsTouched();
    }
  }

  get StoreFormGroup() {
    return this.formGroup.controls;
  }

  formatter(value: any) {
    if (value.name)
      return value.name;
    return value;
  }

  get f() {
    return this.formGroup.controls;
  }

  uomSearch = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        //this.filterData = [];
      }),
      switchMap(term => (term === '' || term.toString().length < 2) ? [] :
        new Promise((resolve, reject) => {
          term = term.toLowerCase();
          this.BindMasterUOM(term)
            .then(() => {
              resolve(this.UOMData);
              return this.UOMData;
            });
        })
      ), catchError(() => {
        //this.searchFailed = true;
        //this.searching = false;
        return [];
      })
    );

  private BindMasterUOM(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getBaseUOMList("uomTypeId eq 'INVENTORYUOM' and contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName", true)
      ]).then(function (response: any) {
        current.UOMData = response[0].value;
        resolve();
      });
    });
  }

  search = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map(term => term === '' ? []
        : this.locationDataList.filter(v => v.name.toLowerCase().indexOf(term.toLowerCase()) > -1).slice(0, 10)),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      })
    );
  }


  public onBedNumberchange(event) {
    this.item.code = event.item.code;
    this.item.name = event.item.name;
    this.item.locationId = event.item.id;
    this.sharedService.getParentHierarcyName(event.item.id).then((response) => {
      this.item.bedLocationHierarcy = response;
    });
  }

  public onStoreNameBlur(event) {
    this.item.storeName = event.target.value;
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

    if(this.selectedStoreName !== this.item.storeName) {
      const matchingControl = this.formGroup.controls["StoreName"];
      matchingControl.setErrors({ mustMatch: true });
      this.formGroup.updateValueAndValidity();
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.id) {
      this.storemasterService.update(this.item).then(
        (response) => {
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
      this.storemasterService.create(this.item).then(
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

  linkClick() {
    this.linkDisable = true;
    this.formGroup.get("BlockInactiveReason").setValidators([Validators.required]);
    this.formGroup.get("BlockInactiveReason").setErrors({ 'required': true });
  }

  @HostListener('document:keydown.control.s', ['$event'])
  handleSaveShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.save();
  }

  @HostListener('document:keydown.escape', ['$event'])
  @HostListener('document:keydown.alt.shift.x', ['$event'])
  handleCancelShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.onBackClick();
  }
}

import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators, FormBuilder, FormArray } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonDropdownModel, CommonMethod, FormValidationService, InlineEditableTableComponent, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { Observable, Subject } from 'rxjs';
import { ItemAddDrugModel } from '../../../models/item-drug-add-model';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { DrugDetailModel, DrugGenericsFormStrengthModel, DrugRouteofAdministrationModel } from 'cpoe-service-app';
import { SharedService } from '../../../services/shared.service';
import { RejectedResponse } from 'pck-api';
import { DrugModel } from '../../../models/drug-model';
var currentComponent = null;
@Component({
  selector: 'invt-item-drug-add',
  templateUrl: './item-drug-add.component.html',
  styleUrls: ['./item-drug-add.component.scss']
})
export class ItemDrugAddComponent implements OnInit {
  @Input() itemNameDisplayData: string = "";
  @Input() categoryData: any;
  @ViewChild('drugGenericList', { static: true })
  public drugGenericList: InlineEditableTableComponent;
  @ViewChild('purchaseUomCodeDDL', { static: false })
  public purchaseUomCodeDDLComponent: MatSelectComponent;
  @ViewChild('SalesUOMDDL', { static: false })
  public SalesUOMDDLComponent: MatSelectComponent;
  @ViewChild('itemCategoryCodeDDL', { static: false })
  public itemCategoryCodeDDLComponent: MatSelectComponent;
  @ViewChild('DrugGenericNameListData', { static: false })
  public DrugGenericNameListDataDDLComponent: MatSelectComponent;
  @ViewChild('DrugFormListData', { static: false })
  public DrugFormListDataDDLComponent: MatSelectComponent;
  @ViewChild('RoaListData', { static: false })
  public RoaListDataDDLComponent: MatSelectComponent;
  @ViewChild('ReqUOMDDL', { static: false })
  public ReqUOMDDLComponent: MatSelectComponent;
  @ViewChild('BaseUomCodeDDL', { static: false })
  public BaseUomCodeDDLComponent: MatSelectComponent;
  @ViewChild('TrackUomCodeDDL', { static: false })
  public TrackUomCodeDDLComponent: MatSelectComponent;
  // @ViewChild('drugGenericList', { static: true })
  // private tableComponent: InlineEditableTableComponent;
  @Output() drgugGenericEvent = new EventEmitter();
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;
  submitted = true;
  @Input() item: ItemAddDrugModel;
  formCode: string;
  objdtod: string;
  RouteofAdministrations: any;
  hide: boolean = true;
  trackUomCodedisplay: any;
  requestingUomDisplayData: any;
  @Input() data: DrugGenericsFormStrengthModel[] = [];
  @Input() drguMixtureEvent: EventEmitter<any>;
  @Output() onClose = new EventEmitter<any>();
  ItemTypeData: CommonDropdownModel[] = [];
  ROAListData: CommonDropdownModel[] = [];
  drugFromNameData: CommonDropdownModel[] = [];
  TrackUomCodeDataList: CommonDropdownModel[] = [];
  RequestingUomDataList: CommonDropdownModel[] = [];
  drugGenericNameData: CommonDropdownModel[] = [];
  UOMData: CommonDropdownModel[];
  DrugGenericDataDisplay: any;
  strengthUomDisplay: any;
  @Input() itemadddrugformGroup: FormGroup;
  strengthUomdispalydata: any;
  // @Input() itemDrugData: ItemAddDrugModel;
  mock_drugRouteofAdministrations: DrugRouteofAdministrationModel[];
  editMode: boolean = false;
  constructor(private router: Router,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public common: CommonMethod,
    private sharedService: SharedService,
    private fb: FormBuilder) { }

  // DrugGenericInlineForm = new FormGroup({
  //   DrugGenericId: new FormControl("", Validators.required),
  //   Strength: new FormControl(""),
  //   UOM: new FormControl(null)
  // });

  // formGroup = new FormGroup({
  //   Name: new FormControl("", Validators.required),
  //   ItemType: new FormControl("", Validators.required),
  //   ItemCategoryCode: new FormControl("", Validators.required),
  //   DrugGenericName: new FormControl(""),
  //   DrugForm: new FormControl("", Validators.required),
  //   Roa: new FormControl("", Validators.required),
  //   Strength: new FormControl(""),
  //   BaseUomCode: new FormControl(""),
  //   TrackUomCode: new FormControl("", Validators.required),
  //   SalesUomCode: new FormControl(""),
  //   PurchaseUomCode: new FormControl(""),
  //   RequestingUom: new FormControl("", Validators.required),
  //   DrugGenericId: new FormControl("", Validators.required),
  //   UOM: new FormControl(null)
  // });


  async ngOnInit(): Promise<void> {
    this.data = [];
    if (this.item.drugDetails !== undefined && this.item.drugDetails !== null) {
      await this.setDrugDetails(this.item.drugDetails);
    }
    this.fetchData().then(() => {
      this.getDataDrugGen();
      this.getDataDrugUOm();
    });
    // this.sharedService.fetch_Enum_From_item("ItemType").then((response) => {
    //   this.ItemTypeData = response;
    //   this.item.itemType = "DRUGS";
    // });

    this.sharedService.getBaseUOMList("id eq " + this.item.requestingUom, "")
      .then((response) => {

        this.trackUomCodedisplay = response.value[0].displayName;
        this.requestingUomDisplayData = response.value[0].displayName;
        this.item.requestingUom = response.value[0].id;

        // response.value.forEach(element => {
        //   if (element.displayName == "Each") {
        //     this.strengthUomdispalydata = element.displayName;
        //     this.item.drugDetails.forEach((x) => {
        //       x.strengthUom = element.id;
        //       this.item.drugDetails.push(x);
        //     });
        //     this.item.drugDetails[0].strengthUom = element.id
        //     this.trackUomCodedisplay = response.displayName;
        //     // this.item.itemuomaccount.trackUomCode = element.id
        //     this.requestingUomDisplayData = response.displayName;
        //     this.item.requestingUom = response.id;
        //   }

        // });

      });

    //Get selected ROA (import ke baad array empty bhi ho sakti hai)
    if (this.item.drugRouteofAdministrations?.length > 0) {
      const routeCode = this.item.drugRouteofAdministrations?.[0]?.routeOfAdministrationCode;
      if (routeCode) {
        this.sharedService.getROAById(routeCode).then((response) => {

          // const objDrugROA = new DrugRouteofAdministrationModel();
          // objDrugROA.routeOfAdministrationCode = response.id;
          // if(!this.item.drugRouteofAdministrations) {
          //   this.item.drugRouteofAdministrations = [];
          // }
          // this.item.drugRouteofAdministrations.push(objDrugROA);
          // this.RouteofAdministrations = response.name;
          this.itemadddrugformGroup.get('Roa')?.setValue(response?.name ?? response?.displayName ?? '');

        });
      }
    }

    this.sharedService.getItemsCategoryData("", "").then((response) => {
      this.itemCategoryCodeDDLComponent.setDataSource(response.value);
      response.value.forEach(element => {
        if (element.displayName == "Drug") {
          // this.item.itemuomaccount.itemCategoryCode = element.id;
        }
      });
    });
    //Get selected form drug
    if (this.item.formCode != '') {
      this.sharedService.getDrugForm(this.item.formCode).then((response) => {
        this.formCode = response?.name?.toString?.() ?? '';
        this.item.formCode = response?.id?.toString?.() ?? this.item.formCode;
        // reactive control ko bhi set karein (warna Drug Form required/blank dikh sakta hai)
        this.itemadddrugformGroup.get('DrugForm')?.setValue(response?.name ?? response?.displayName ?? '');
      });
    }

    // this.drugGenericList.dataSource.data = this.item.drugDetails;
    // this.editMode = true;
  }

  async setDrugDetails(drugs: DrugDetailModel[]): Promise<void> {
    const mappedDrugs = await Promise.all(drugs.map(async (drug) => {
      return {
        id: drug.id ?? '',
        genericCode: drug.genericCode ?? '',
        strength: drug.strength ?? 0,
        strengthUom: drug.strengthUom ?? '',
        formCode: '',
        genericCodeDisplayName: await this.getdruggenericName(drug.genericCode),
        strengthUomDisplayName: await this.getUOMName(drug.strengthUom),
        drugForm: {
          id: '',
          code: '',
          name: '',
          displayName: '',
          status: 'ACTIVE',
          checked: false,
          orderQuantityCalculation: false
        }
      };
    }));

    this.data = mappedDrugs;
  }




  public getDrugItem(id) {
    this.sharedService.fetchDrugsOdata("inventoryId eq" + id, "", true).then((res) => {
      this.item = res.value;
      if (this.item === null) {
        this.item = new ItemAddDrugModel();
      }
    })
  }

  get f() {
    return this.itemadddrugformGroup.controls;
  }

  public fetchData() {
    return new Promise((resolve, reject) => {
      this.drugGenericList.bind(() =>
        new Promise((resolve, reject) => {
          resolve(this.data);
        })
      );
      resolve(this.data);
      this.drugGenericList.refresh();
    })
  }

  getDataDrugGen() {
    if (this.drugGenericList.dataSource.data.length > 0) {
      var genericCode = this.drugGenericList.dataSource.data.map(x => x.genericCode);
      this.sharedService.druggenericfetchOdata("id in(" + genericCode + ")", "").then((response: any) => {
        response.value.forEach(element => {
          element.displayName = element.displayName;
        });
        this.DrugGenericDataDisplay = response.value;
      });
    }
  }
  getDataDrugUOm() {
    if (this.drugGenericList.dataSource.data.length > 0) {
      var strengthUom = this.drugGenericList.dataSource.data.map(x => x.strengthUom);
      this.sharedService.getUommasters("id in(" + strengthUom + ")", "").then((response: any) => {
        response.value.forEach(element => {
          element.displayName = element.displayName;
        });
        this.strengthUomDisplay = response.value;
      });

    }
  }

  private BindMasterROASearch(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.RoaListFetchOdata("contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName", true)
      ]).then(function (response) {
        current.ROAListData = response[0].value;
        resolve();
      });
    });
  }

  onRoaSearch = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap(term => term === '' ? [] :
        new Promise((resolve, reject) => {
          this.BindMasterROASearch(term)
            .then(() => {
              resolve(this.ROAListData);
              return this.ROAListData;
            });
        })
      ), catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  onTextValueChange(field) {
    // if(field.text == "strength") {
    //   this.item.drugDetails[field.text] = field.value;
    // } else {
    this.item[field.text] = field.value;
    // }
  }

  onitemTypeodeSelection(event) {
    //  this.item.itemuomaccount.itemType = event;
    // this.item.itemType = event;

  }

  onitemCategoryCodeSelection(event) {
    // this.item.itemuomaccount.itemCategoryCode = event;
  }

  ondruggenericStatusChange(item, field) {
    if (field === "CombinationDrug") {
      this.item.combinationDrug = !item.combinationDrug;
      this.sharedService.combinationDrug = this.item.combinationDrug;
    }
  }

  private BindMasterDataDrugrom(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.drugromFetchOdata("contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName", true)
      ]).then(function (response) {
        current.drugFromNameData = response[0].value;
        resolve();
      });
    });
  }

  searchformCode = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap(term => term === '' ? [] :
        new Promise((resolve, reject) => {
          this.BindMasterDataDrugrom(term)
            .then(() => {
              resolve(this.drugFromNameData);
              return this.drugFromNameData;
            });
        })
      ), catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  private BindMasterTrackUomCode(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getBaseUOMList("uomTypeId eq 'INVENTORYUOM' and contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName", true)
      ]).then(function (response) {
        current.TrackUomCodeDataList = response[0].value;
        resolve();
      });
    });
  }

  TrackUomCodeSearch = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap(term => term === '' ? [] :
        new Promise((resolve, reject) => {
          this.BindMasterTrackUomCode(term)
            .then(() => {
              resolve(this.TrackUomCodeDataList);
              return this.TrackUomCodeDataList;
            });
        })
      ), catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  private BindMasterRequestingUom(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getBaseUOMList("uomTypeId eq 'INVENTORYUOM' and contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName", true)
      ]).then(function (response) {
        current.RequestingUomDataList = response[0].value;
        resolve();
      });
    });
  }

  RequestingUomSearch = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap(term => term === '' ? [] :
        new Promise((resolve, reject) => {
          this.BindMasterRequestingUom(term)
            .then(() => {
              resolve(this.RequestingUomDataList);
              return this.RequestingUomDataList;
            });
        })
      ), catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  private BindMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.druggenericfetchOdata("contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName", true)
      ]).then(function (response) {
        current.drugGenericNameData = response[0].value;
        resolve();
      });
    });
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap(term => term === '' ? [] :
        new Promise((resolve, reject) => {
          this.BindMasterData(term)
            .then(() => {
              resolve(this.drugGenericNameData);
              return this.drugGenericNameData;
            });
        })
      ), catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  private BindMasterDataUOM(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getBaseUOMList("contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName")
      ]).then(function (response) {
        current.UOMData = response[0].value;
        resolve();
      });
    });
  }

  searchUOM = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap(term => term === '' ? [] :
        new Promise((resolve, reject) => {
          this.BindMasterDataUOM(term)
            .then(() => {
              resolve(this.UOMData);
              return this.UOMData;
            });
        })
      ), catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  formatter(value: any) {
    if (value.name)
      return value.name;
    else if (value)
      return value;
  }

  onDrugFormSelection(id) {
    this.item.formCode = id.item.id;
    this.formCode = id.item.name;
  }

  onRoaSelection(event) {
    const objDrugROA = new DrugRouteofAdministrationModel();
    objDrugROA.routeOfAdministrationCode = event.item?.id;
    if (this.item.drugRouteofAdministrations?.length > 0) {
      this.item.drugRouteofAdministrations[0].routeOfAdministrationCode = event.item?.id;
    }
    else {
      if (!this.item.drugRouteofAdministrations) {
        this.item.drugRouteofAdministrations = [];
        this.item.drugRouteofAdministrations.push(objDrugROA);
      }
    }
  }

  onpurchaseUomCodeChange(event) {
    // this.item.itemuomaccount.purchaseUomCode = event;
  }

  onsalesUomCodeChange(event) {
    // this.item.itemuomaccount.salesUomCode = event;
  }

  onTrackUomCodeSelection(event) {
    // this.item.itemuomaccount.trackUomCode = event.item.id;
    this.trackUomCodedisplay = event.item.id;
  }

  onReqUOMSelection(event) {
    this.item.requestingUom = event.item.id;
    this.requestingUomDisplayData = event.item.name;
  }
  Edititem(edititem: any) {
    var data = this.drugGenericList.dataSource.data;
    if (data.length > 0) {
      this.drugGenericList.dataSource.data.forEach(element => {
        if (typeof (element.genericCode) != "string") {
          element.genericCode = element.genericCode.id;
        }
        if (typeof (element.strengthUom) != "string") {
          element.strengthUom = element.strengthUom.id;
        }
      });
      this.sharedService.drugData.next(data);
      this.drgugGenericEvent.emit(this.item.drugDetails);
    }
  }

  Additem() {
    if (this.sharedService.combinationDrug) {
      let item1 = new DrugDetailModel();
      item1.id = undefined;
      item1.genericCode = undefined;
      item1.strength = 1;
      item1.strengthUom = undefined;
      this.drugGenericList.addItem(item1);
    }
    else if (this.data != undefined && this.data.length === 0) {
      let item1 = new DrugDetailModel();
      item1.id = undefined;
      item1.genericCode = undefined;
      item1.strength = 1;
      item1.strengthUom = undefined;
      this.drugGenericList.addItem(item1);
    }
    else if (this.item.combinationDrug === false) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Drug.CombinationDrugMessage")
      );
    }
  }

  editDataBind(event: any) {
    this.sharedService.getBaseUOMList("id in(" + event.strengthUom + ")", "").then((response: any) => {
      event.strengthUom = response.value[0];
    });

    this.sharedService.druggenericfetchOdata("id in(" + event.genericCode + ")", "").then((response: any) => {
      event.genericCode = response.value[0];
    });
  }

  async getdruggenericName(id: string): Promise<string | null> {
    try {
      const response: any = await this.sharedService.druggenericfetchOdata(`id in(${id})`, '');
      return response?.value?.[0]?.displayName || null;
    } catch (error) {
      console.error('Failed to fetch drug generic name:', error);
      return null;
    }
  }

  async getUOMName(id: string): Promise<string> {
    const response: any = await this.sharedService.getBaseUOMList(`id in(${id})`, "");
    return response?.value?.[0]?.displayName ?? '';
  }

  Deleteitem(edititem: any) {
    var data = this.drugGenericList.dataSource.data;
    this.drgugGenericEvent.next(data);
  }

  public drugDetailEvent(data: DrugDetailModel[]) {
    var mydata = currentComponent.drugGenericList.dataSource.data as DrugDetailModel[];
    if (mydata == null || mydata == undefined) {
      mydata = [];
    }
    for (let index = 0; index < data.length; index++) {
      var newItem: any;
      newItem = data[index];
      data[index] = newItem;
      //currentComponent.drugGenericList.push(newItem);
      currentComponent.drugGenericList.addItem(newItem);
      currentComponent.drugGenericList.applyEdit(newItem);
    }
    currentComponent.drgugGenericEvent.next(mydata);
    currentComponent.data = mydata;

  }

  onDrugGenericIdSelection(event, row) {
    row.genericCode = event.item.id;
    row.genericCodeDisplayName = event.item.name;
    this.drguMixtureEvent.subscribe(this.drugDetailEvent);
  }

  onDrugGenericUOMSelection(event, row) {
    row.strengthUom = event.item.id;
    row.strengthUomDisplayName = event.item.name;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    //   this.itemadddrugformGroup.markAllAsTouched();
    //   this.submitted = true;
    //   if(this.itemadddrugformGroup.invalid) {
    //     (button as HTMLElement).removeAttribute('disabled');
    return;
    //   }

    //   // if(this.item.itemuomaccount.purchaseUomCode == null) {
    //   //   this.item.itemuomaccount.purchaseUomCode = "00000000-0000-0000-0000-000000000000";
    //   // }

    //   // if(this.item.itemuomaccount.salesUomCode == null) {
    //   //   this.item.itemuomaccount.salesUomCode = "00000000-0000-0000-0000-000000000000";
    //   // }

    //   this.item.displayName = this.item.name;

    //   this.sharedService.create(this.item).then(
    //     (response: any) => {
    //       var drugModel = new DrugModel();
    //       var routAdministaor = new DrugRouteofAdministrationModel();
    //       drugModel.drugGenericStrenghUom = "00000000-0000-0000-0000-000000000000";
    //       drugModel.drugGenericStrenghName = this.item.drugGenericStrenghName;
    //       drugModel.drugMixtures = [];
    //       drugModel.drugDetails = [];
    //       drugModel.drugRouteofAdministrations = [];
    //       drugModel.formCode = this.item.formCode;
    //       drugModel.code = response.code;
    //       drugModel.isMapped = false;
    //       drugModel.mixture = false;
    //       drugModel.name = this.item.name;
    //       drugModel.requestingUnitNumber = this.item.requestingUnitNumber;
    //       drugModel.requestingUom = this.item.requestingUom;
    //       drugModel.status = "ACTIVE";
    //       drugModel.inventoryId = response.id;

    //       drugModel.itemType = this.item.itemType;


    //       drugModel.requestingUom = this.item.requestingUom;
    //       this.item.drugDetails[0].genericCode = this.item.drugGenericName;
    //       drugModel.drugDetails = this.drugGenericList.dataSource.data;
    //       var durgeName = "";
    //       this.drugGenericList.dataSource.data.forEach(element => {

    //         durgeName += element.genericCodeDisplayName + " " + element.strength.toString() + " " + element.strengthUomDisplayName + ",";
    //       });


    //       drugModel.drugRouteofAdministrations.push(routAdministaor);
    //       if(response) {
    //         var objdto = JSON.stringify(drugModel);
    //         this.sharedService.AddDrugfromMedication(objdto).then(
    //           (response: any) => {
    //             this.formValidationService.showSuccessToast(
    //               this.translationService.translate("Common.SaveMsg")
    //             );

    //             if(durgeName == null || durgeName == undefined || durgeName == "") {
    //               this.objdtod = this.item.name;
    //             } else {
    //               this.objdtod = this.item.name + " " + '(' + " " + durgeName.substring(0, durgeName.length - 1) + " " + ')';
    //             }

    //             if(this.item.itemType == "DRUGS") {
    //               response.displayNameGen = this.objdtod;
    //             } else {
    //               response.displayNameGen = "";
    //             }
    //             let first = this.item.itemType.substring(0, 1).toUpperCase();
    //             this.item.itemType = first + this.item.itemType.substring(1).toLowerCase();
    //             response.itemType = this.item.itemType;
    //             this.backToList(response);
    //           },
    //           (rejected: RejectedResponse) => {
    //             this.formValidationService.BindServerErrors(this.itemadddrugformGroup, rejected);
    //           }
    //         );
    //       }
    //     },
    //     (rejected: RejectedResponse) => {
    //       this.formValidationService.BindServerErrors(this.itemadddrugformGroup, rejected);
    //     }
    //   );
  }

  onBackClick() {
    this.backToList();
  }

  private backToList(objdto?) {
    this.onClose.emit(objdto);
  }

  checkListData() {
    return this.drugGenericList.dataSource.data.length;
  }
}

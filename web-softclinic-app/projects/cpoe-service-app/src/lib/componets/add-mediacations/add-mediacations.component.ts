import { id } from 'date-fns/locale';
import { MatSelectComponent, CommonDropdownModel, FormValidationService, ResourceTranslationService, InlineEditableTableComponent, CommonMethod } from 'pck-general-components';
import { Component, OnInit, ViewChild, Input, Output, EventEmitter } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AddMediacationsModel } from '../../models/add-mediacations-model';
import { SharedService } from '../../services/shared.service';
import { Router } from '@angular/router';
import { AddmediacationsServices } from '../../services/addmediacations-service';
import { RejectedResponse } from 'pck-api';
import { ItemUOMAccountModel } from '../../models/itemUOMAccount-model';
import { DrugDetailModel } from '../../models/drug-detail-model';
import { DrugModel } from '../../models/drug-model';
import { DrugRouteofAdministrationModel } from '../../models/drugrouteofadministrations-model';
import { debounceTime, distinctUntilChanged, tap, switchMap, catchError, merge } from 'rxjs/operators';
import { NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { Observable, Subject } from 'rxjs';
//import { DrugService } from 'projects/pharmacy-service-app/src/lib/services/drug-service';
import { DrugGenericsFormStrengthModel } from '../../models/druggenericsformstrength-model';

var currentComponent = null;
@Component({
  selector: 'cpoe-add-mediacations',
  templateUrl: './add-mediacations.component.html',
  styleUrls: ['./add-mediacations.component.scss']
})
export class AddMediacationsComponent implements OnInit {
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

  @ViewChild('drugGenericList', { static: true })
  public drugGenericList: InlineEditableTableComponent;
  @ViewChild('drugGenericList', { static: true })
  private tableComponent: InlineEditableTableComponent;
  @Output() onClose = new EventEmitter<any>();
  @Output() drgugGenericEvent = new EventEmitter();
  @Input() data: DrugGenericsFormStrengthModel[] = [];
  @Input() drguMixtureEvent: EventEmitter<any>;

  @ViewChild(NgbTypeahead, { static: true }) ngbTypeahead: NgbTypeahead;


  hide: boolean = true;
  @Input() itemNameDisplayData: string = "";

  item: AddMediacationsModel = new AddMediacationsModel();

  ItemTypeData: CommonDropdownModel[] = [];
  DefaultUOMValue: any;

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;
  drugGenericNameData: CommonDropdownModel[] = [];
  drugFromNameData: CommonDropdownModel[] = [];
  drugGeneric: string;
  formCode: string;

  submitted = false;
  drugGenericNameDataDisplay: any;
  genericCodeDisplayName: any;
  strengthUomDisplaydata: any;
  objdtod: string;
  BaseUOMListData: CommonDropdownModel[] = [];
  strengthUomdispalydata: any;
  RouteofAdministrations: any;
  ROAListData: CommonDropdownModel[] = [];
  requestingUomDisplayData: any;
  RequestingUomDataList: CommonDropdownModel[] = [];
  trackUomCodedisplay: any;
  TrackUomCodeDataList: CommonDropdownModel[] = [];
  UOMData: CommonDropdownModel[];
  DrugGenericDataDisplay: any;
  strengthUomDisplay: any;

  constructor(private sharedService: SharedService,
    private router: Router,
    public addmediacationsServices: AddmediacationsServices,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public common: CommonMethod) { }

  DrugGenericInlineForm = new FormGroup({
    DrugGenericId: new FormControl("", Validators.required),
    Strength: new FormControl(""),
    UOM: new FormControl(null)

  });

  formGroup = new FormGroup({
    Name: new FormControl("", Validators.required),
    ItemType: new FormControl("", Validators.required),
    ItemCategoryCode: new FormControl("", Validators.required),
    DrugGenericName: new FormControl(""),
    DrugForm: new FormControl("", Validators.required),
    Roa: new FormControl("", Validators.required),
    Strength: new FormControl(""),
    BaseUomCode: new FormControl(""),
    TrackUomCode: new FormControl("", Validators.required),
    SalesUomCode: new FormControl(""),
    PurchaseUomCode: new FormControl(""),
    RequestingUom: new FormControl("", Validators.required)
  });

  ngOnInit(): void {
    this.sharedService.fetchItemTypeMasterOData("", "id,name,displayName,itemType &$orderby=code").then((response) => {
      this.ItemTypeData = response.value;
      this.item.itemType = "DRUGS";
    });
    this.item.name = this.itemNameDisplayData;
    this.item.combinationDrug = false;
    // this.sharedService.drugGenericNameFetchOdata("", "").then((response) => {
    // this.DrugGenericNameListDataDDLComponent.setDataSource(response.value);
    // });

    // this.sharedService.drugromFetchOdata("", "").then((response) => {
    // this.DrugFormListDataDDLComponent.setDataSource(response.value);
    // });


    // this.sharedService.RoaListFetchOdata("", "").then((response) => {
    //   this.RoaListDataDDLComponent.setDataSource(response.value);
    // });

    this.fetchData().then(() => {
      this.getDataDrugGen();
      this.getDataDrugUOm();
    });


    this.sharedService.getBaseUOMList("uomTypeId eq 'INVENTORYUOM'", "")
      .then((response: any) => {
        response.value.forEach(element => {
          if (element.displayName == "Each") {
            this.strengthUomdispalydata = element.displayName;
            this.item.drugDetails.strengthUom = element.id
            this.trackUomCodedisplay = element.displayName;
            this.item.itemuomaccount.trackUomCode = element.id
            this.requestingUomDisplayData = element.displayName;
            this.item.requestingUom = element.id;
          }
        });
      });

    this.sharedService.itemCategoriesFetchOdatsa("", "").then((response) => {
      this.itemCategoryCodeDDLComponent.setDataSource(response.value);
      response.value.forEach(element => {
        if (element.displayName == "Drug") {
          this.item.itemuomaccount.itemCategoryCode = element.id;
        }
      });
    });

    // this.sharedService.getUOMList("uomTypeId eq 'INVENTORYUOM'", "").then((response: any) => {
    //   this.ReqUOMDDLComponent.setDataSource(response.value);
    // });

    if(this.item.id) {
    } else {
      this.item.status = "ACTIVE";
      this.item.code = "Auto generated";
      this.item.itemuomaccount = new ItemUOMAccountModel();
      this.item.drugDetails = new DrugDetailModel();

    }
  }

  get f() {
    return this.formGroup.controls;
  }
  public fetchData(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.drugGenericList.bind(() =>
        new Promise((resolve, reject) => {
          resolve(this.data);
        })
      );
      // this.tableComponent.validateRow = ((row: DrugGenericsFormStrengthModel) => {
      //   if(row.strength < 1) {
      //     return 'Strength must be greater than 0.';
      //   }
      // });
      this.tableComponent.refresh();
      resolve();
    })
  }
  public getData() {
    const data = this.drugGenericList.dataSource.data;
    return data;
  }
  public drugDetailEvent(data: DrugDetailModel[]) {
    var mydata = currentComponent.drugGenericList.dataSource.data as DrugDetailModel[];
    if(mydata == null || mydata == undefined) {
      mydata = [];
    }
    for(let index = 0; index < data.length; index++) {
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
  private BindMasterDataUOM(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getUOMList("contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName")
      ]).then(function (response) {
        current.UOMData = response[0].value;
        resolve();
      });
    });
  }
  getDataDrugGen() {
    if(this.drugGenericList.dataSource.data.length > 0) {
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
    if(this.drugGenericList.dataSource.data.length > 0) {
      var strengthUom = this.drugGenericList.dataSource.data.map(x => x.strengthUom);
      this.sharedService.getUOMList("id in(" + strengthUom + ")", "").then((response: any) => {
        response.value.forEach(element => {
          element.displayName = element.displayName;
        });
        this.strengthUomDisplay = response.value;
      });

    }
  }
  onTextValueChange(field) {
    if(field.text == "strength") {
      this.item.drugDetails[field.text] = field.value;
    } else {
      this.item[field.text] = field.value;
    }
  }

  onitemCategoryCodeSelection(event) {
    this.item.itemuomaccount.itemCategoryCode = event;
  }

  ondrugGenericNameSelection(id) {
    this.item.drugGenericName = id.item.id;
    this.drugGenericNameDataDisplay = id.item.name;
  }
  onDrugFormSelection(id) {
    this.item.formCode = id.item.id;
    this.formCode = id.item.name;
  }

  onRoaSelection(event) {
    this.item.dRouteofAdministrations = event.item.id;
    this.RouteofAdministrations = event.item.name;

  }
  onBaseUomCodeSelection(event) {
    this.item.drugDetails.strengthUom = event.item.id;
    this.strengthUomdispalydata = event.item.name;
    // var row = this.BaseUomCodeDDLComponent.dataSource ? this.BaseUomCodeDDLComponent.dataSource.find(x => x.id == event) : "";
    // this.strengthUomDisplaydata = row.displayName;
  }
  onitemTypeodeSelection(event) {
    //  this.item.itemuomaccount.itemType = event;
    this.item.itemType = event;

  }
  onTrackUomCodeSelection(event) {
    this.item.itemuomaccount.trackUomCode = event.item.id;
    this.trackUomCodedisplay = event.item.id;
  }
  onsalesUomCodeChange(event) {
    this.item.itemuomaccount.salesUomCode = event;

  }
  onpurchaseUomCodeChange(event) {
    this.item.itemuomaccount.purchaseUomCode = event;

  }
  onReqUOMSelection(event) {
    this.item.requestingUom = event.item.id;
    this.requestingUomDisplayData = event.item.name;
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
  ondruggenericStatusChange(item, field) {
    if(field === "CombinationDrug") {
      this.item.combinationDrug = !item.combinationDrug;
      this.sharedService.combinationDrug = this.item.combinationDrug;
    }
  }
  Edititem(edititem: any) {
    var data = this.drugGenericList.dataSource.data;
    if(data.length > 0) {
      this.drugGenericList.dataSource.data.forEach(element => {
        if (typeof (element.genericCode) != "string") {
          element.genericCode = element.genericCode.id;
        }
        if (typeof (element.strengthUom) != "string") {
          element.strengthUom = element.strengthUom.id;
        }

      });
      this.drgugGenericEvent.next
        (data);
    }

  }
  Additem() {
    if(this.sharedService.combinationDrug) {
      let item1 = new DrugDetailModel();
      item1.id = undefined;
      item1.genericCode = undefined;
      item1.strength = 1;
      item1.strengthUom = undefined;
      this.drugGenericList.addItem(item1);
    }
    else if(this.data != undefined && this.data.length === 0) {
      let item1 = new DrugDetailModel();
      item1.id = undefined;
      item1.genericCode = undefined;
      item1.strength = 1;
      item1.strengthUom = undefined;
      this.drugGenericList.addItem(item1);
    }
    else if(this.item.combinationDrug === false) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Drug.CombinationDrugMessage")
      );
    }
  }
  editDataBind(event: any) {
    this.sharedService.getUOMList("id in(" + event.strengthUom + ")", "").then((response: any) => {
      event.strengthUom = response.value[0];
    });

    this.sharedService.druggenericfetchOdata("id in(" + event.genericCode + ")", "").then((response: any) => {
      event.genericCode = response.value[0];
    });
  }
  Deleteitem(edititem: any) {
    var data = this.drugGenericList.dataSource.data;
    this.drgugGenericEvent.next(data);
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
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.itemuomaccount.purchaseUomCode == null) {
      this.item.itemuomaccount.purchaseUomCode = "00000000-0000-0000-0000-000000000000";
    }

    if(this.item.itemuomaccount.salesUomCode == null) {
      this.item.itemuomaccount.salesUomCode = "00000000-0000-0000-0000-000000000000";
    }

    this.item.displayName = this.item.name;

    this.sharedService.create(this.item).then(
      (response: any) => {
        var drugModel = new DrugModel();
        var routAdministaor = new DrugRouteofAdministrationModel();
        drugModel.drugGenericStrenghUom = "00000000-0000-0000-0000-000000000000";
        drugModel.drugGenericStrenghName = this.item.drugGenericStrenghName;
        drugModel.drugMixtures = [];
        drugModel.drugDetails = [];
        drugModel.drugRouteofAdministrations = [];
        drugModel.formCode = this.item.formCode;
        drugModel.code = response.code;
        drugModel.isMapped = false;
        drugModel.mixture = false;
        drugModel.name = this.item.name;
        drugModel.requestingUnitNumber = this.item.requestingUnitNumber;
        drugModel.requestingUom = this.item.requestingUom;
        drugModel.status = "ACTIVE";
        drugModel.inventoryId = response.id;

        drugModel.itemType = this.item.itemType;


        routAdministaor.routeOfAdministrationCode = this.item.dRouteofAdministrations;

        drugModel.requestingUom = this.item.requestingUom;
        this.item.drugDetails.genericCode = this.item.drugGenericName;
        drugModel.drugDetails = this.drugGenericList.dataSource.data;
        var durgeName = "";
        this.drugGenericList.dataSource.data.forEach(element => {

          durgeName += element.genericCodeDisplayName + " " + element.strength.toString() + " " + element.strengthUomDisplayName + ",";
        });


        drugModel.drugRouteofAdministrations.push(routAdministaor);
        if(response) {
          var objdto = JSON.stringify(drugModel);
          this.sharedService.AddDrugfromMedication(objdto).then(
            (response: any) => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.SaveMsg")
              );

              if(durgeName == null || durgeName == undefined || durgeName == "") {
                this.objdtod = this.item.name;
              } else {
                this.objdtod = this.item.name + " " + '(' + " " + durgeName.substring(0, durgeName.length - 1) + " " + ')';
              }

              if(this.item.itemType == "DRUGS") {
                response.displayNameGen = this.objdtod;
              } else {
                response.displayNameGen = "";
              }
              let first = this.item.itemType.substring(0, 1).toUpperCase();
              this.item.itemType = first + this.item.itemType.substring(1).toLowerCase();
              response.itemType = this.item.itemType;
              this.backToList(response);
            },
            (rejected: RejectedResponse) => {
              this.formValidationService.BindServerErrors(this.formGroup, rejected);
            }
          );
        }
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
  }

  onBackClick() {
    this.backToList();
  }

  private backToList(objdto?) {
    this.onClose.emit(objdto);
  }

  formatter(value: any) {
    if (value.name)
      return value.name;
    else if (value)
      return value;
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


  private BindMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.drugGenericNameFetchOdata("contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName", true)
      ]).then(function (response) {
        current.drugGenericNameData = response[0].value;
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


  BaseUomCodeSearchFormCode = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap(term => term === '' ? [] :
        new Promise((resolve, reject) => {
          this.BindMasterBaseUomCodeSearch(term)
            .then(() => {
              resolve(this.BaseUOMListData);
              return this.BaseUOMListData;
            });
        })
      ), catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );


  private BindMasterBaseUomCodeSearch(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getBaseUOMList("uomTypeId eq 'INVENTORYUOM' and contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName", true)
      ]).then(function (response) {
        current.BaseUOMListData = response[0].value;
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


  private BindMasterRequestingUom(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getUOMList("uomTypeId eq 'INVENTORYUOM' and contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName", true)
      ]).then(function (response) {
        current.RequestingUomDataList = response[0].value;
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


}

import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from "@angular/core";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  FormValidationService,
  ResourceTranslationService,
  InlineEditableTableComponent,
  CommonMethod,
} from "pck-general-components";
import { DrugModel } from '../../../models/drug-model';
import { DrugGenericService } from '../../../services/druggeneric-service';
import { DrugService } from '../../../services/drug-service';
import { DrugDetailModel } from '../../../models/drug-detail-model';
import { DrugGenericsFormStrengthModel } from '../../../models/druggenericsformstrength-model';
import { SharedService } from '../../../services/shared.service';
import { NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { Observable, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { id } from 'date-fns/locale';

var currentComponent = null;
@Component({
  selector: 'pharmacy-drug-generic',
  templateUrl: './drug-generic.component.html',
  styleUrls: ['./drug-generic.component.scss']
})
export class DrugGenericDetailComponent implements OnInit {
  @ViewChild('drugGenericList', { static: true })
  public drugGenericList: InlineEditableTableComponent;

  @ViewChild('drugGenericList', { static: true })
  private tableComponent: InlineEditableTableComponent;

  DrugDetail: DrugDetailModel = new DrugDetailModel();

  @ViewChild(NgbTypeahead, { static: true }) ngbTypeahead: NgbTypeahead;

  @Input() data: DrugGenericsFormStrengthModel[] = [];
  @Input() submitted: boolean;
  @Output() drgugGenericEvent = new EventEmitter();
  @Input() drguMixtureEvent: EventEmitter<any>;

  @Input() item: DrugModel;
  title: string;

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;

  DrugGenericData: CommonDropdownModel[];
  UOMData: CommonDropdownModel[];
  DrugGenericInlineForm = new FormGroup({
    DrugGenericId: new FormControl("", Validators.required),
    Strength: new FormControl("", Validators.required),
    UOM: new FormControl(null)

  });
  DrugGenericDataDisplay: any;
  strengthUomDisplay: any;
  constructor(private DrugGenericService: DrugGenericService,
    private drugServiceUOM: DrugService,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public common: CommonMethod
  ) {
  }

  ngOnInit() {
    //this.drugServiceUOM.combinationDrug=
    currentComponent = this;
    this.drguMixtureEvent.subscribe(this.drugDetailEvent);

    // this.DrugGenericService.fetchOdata("", "").then((response: any) => {
    // this.DrugGenericDataDisplay = response.value;
    // });

    // this.sharedService.getUOMList("uomTypeId eq 'INVENTORYUOM'", "").then((response: any) => {

    // this.UOMData = response.value;
    // });

    this.fetchData().then(() => {
      this.getDataDrugGen();
      this.getDataDrugUOm();
    });
  }
  public getData() {
    const data = this.drugGenericList.dataSource.data;
    return data;
  }

  getUOMTitle(id: string) {
    if (this.strengthUomDisplay == undefined || this.strengthUomDisplay == null || this.strengthUomDisplay.length <= 0) { return ""; }
    return this.strengthUomDisplay.find(x => x.id === id) ? this.strengthUomDisplay.find(x => x.id === id).displayName : "";
  }
  getGenericName(id: string) {
    if (this.DrugGenericDataDisplay == undefined || this.DrugGenericDataDisplay == null || this.DrugGenericDataDisplay.length <= 0) { return ""; }
    return this.DrugGenericDataDisplay.find(x => x.id === id) ? this.DrugGenericDataDisplay.find(x => x.id === id).displayName : "";
  }
  // getGenericName(id: string) {
  //   if(id === undefined) {
  //     return;
  //   }
  //   else {
  //     return this.DrugGenericData.find(x => x.id === id).displayName;
  //   }
  // }
  // getUOMTitle(id: string) {
  //   if(id === undefined) {
  //     return;
  //   }
  //   else {
  //     return this.UOMData.find(x => x.id === id).displayName;
  //   }
  // }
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
  Additem() {
    if(this.drugServiceUOM.combinationDrug) {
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
    else if(this.item.combinationDrug === false && this.item.drugDetails.length >= 1) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Drug.CombinationDrugMessage")
      );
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
  Deleteitem(edititem: any) {
    var data = this.drugGenericList.dataSource.data;
    this.drgugGenericEvent.next(data);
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
  onDrugGenericIdSelection(event, row) {
    row.genericCode = event.item.id;
    row.genericCodeDisplayName = event.item.name;
    this.drguMixtureEvent.subscribe(this.drugDetailEvent);

  }
  onDrugGenericUOMSelection(event, row) {
    row.strengthUom = event.item.id;
    row.strengthUomDisplayName = event.item.name;


  }
  formatter(value: any) {
    if (value.name)
      return value.name;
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
              resolve(this.DrugGenericData);
              return this.DrugGenericData;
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
        this.DrugGenericService.fetchOdata("contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName")
      ]).then(function (response) {
        current.DrugGenericData = response[0].value;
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


  private BindMasterDataUOM(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getUOMEqualStartContains(term, "INVENTORYUOM")
        ////this.sharedService.getUOMList("contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName")
      ]).then(function (response) {
        current.UOMData = response[0];
        resolve();
      });
    });
  }

  getDataDrugGen() {
    if(this.drugGenericList.dataSource.data.length > 0) {
      var genericCode = this.drugGenericList.dataSource.data.map(x => x.genericCode);
      this.DrugGenericService.fetchOdata("id in(" + genericCode + ")", "").then((response: any) => {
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

  editDataBind(event: any) {
    this.sharedService.getUOMList("id in(" + event.strengthUom + ")", "").then((response: any) => {
      event.strengthUom = response.value[0];
    });

    this.DrugGenericService.fetchOdata("id in(" + event.genericCode + ")", "").then((response: any) => {
      event.genericCode = response.value[0];
    });
  }
}

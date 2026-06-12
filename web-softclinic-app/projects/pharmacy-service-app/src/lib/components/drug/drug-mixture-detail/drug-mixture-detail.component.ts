import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from "@angular/core";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  FormValidationService,
  ResourceTranslationService,
  InlineEditableTableComponent,
} from "pck-general-components";
import { DrugService } from '../../../services/drug-service';
import { DrugMixtureModel } from '../../../models/drugmixture-model';
import { NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { Observable, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';

@Component({
  selector: 'pharmacy-drug-mixture-detail',
  templateUrl: './drug-mixture-detail.component.html',
  styleUrls: ['./drug-mixture-detail.component.scss']
})
export class DrugMixtureDetailComponent implements OnInit {
  @ViewChild('drugMixtureList', { static: true })
  public drugMixtureList: InlineEditableTableComponent;
  @ViewChild('drugMixtureList', { static: true })
  private tableComponent: InlineEditableTableComponent;
  @Input() data: DrugMixtureModel[] = [];
  @Input() submitted: boolean;

  @Output() drgugMixtureEvent = new EventEmitter();

  @ViewChild(NgbTypeahead, { static: true }) ngbTypeahead: NgbTypeahead;

  DrugInlineForm = new FormGroup({
    DrugId: new FormControl("", Validators.required),
    Quantity: new FormControl("", Validators.required)
  });


  DrugCodeListData: CommonDropdownModel[];
  DrugData: CommonDropdownModel[];

  title: string;
  _Edititem: any;

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;

  constructor(
    private DrugService: DrugService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
  ) { }

  ngOnInit() {
    // this.DrugService.fetchOdata("", "").then((response: any) => {
    //   this.DrugData = response.value;

    // });
    this.fetchData().then(() => {
      this.getDataDrugCode();
    });
  }
  public getData() {
    const data = this.drugMixtureList.dataSource.data;
    return data;
  }


  getDrugName(id: string) {
    if (this.DrugCodeListData == undefined || this.DrugCodeListData == null || this.DrugCodeListData.length <= 0)
      return "";
    return this.DrugCodeListData.find(x => x.id === id) ? this.DrugCodeListData.find(x => x.id === id).displayName : "";
    //return "";
    //return this.DrugData.find(x => x.id === id).displayName;
  }
  public fetchData(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.drugMixtureList.bind(() =>
        new Promise((resolve, reject) => {
          resolve(this.data);
        })
      );

      this.tableComponent.validateRow = ((row: DrugMixtureModel) => {
        if(row.drugQuantity < 1) {
          return 'Quantity must be greater than 0.';
        }
      });
      this.tableComponent.refresh();
      resolve();
    });
  }
  Additem() {
    if(this.DrugService.mixtureDrug) {
      let item1 = new DrugMixtureModel();
      item1.id = undefined;
      item1.drugCode = undefined;
      item1.drugQuantity = 1;
      this.drugMixtureList.addItem(item1);
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Drug.MixtureDrugMessage")
      );
    }

  }
  EditItem(item: any) {
    var data = this.drugMixtureList.dataSource.data;
    if(data.length > 0) {
      this.drugMixtureList.dataSource.data.forEach(element => {
        if (typeof (element.drugCode) != "string") {
          element.drugCode = element.drugCode.id;
        }
      });
      this.drgugMixtureEvent.next(this.getData());
    }
    //  this.drgugMixtureEvent.next(this.getData());
  }
  formatter(value: any) {
    if (value.name)
      return value.name;
  }
  onDrugCodeSelection(event, row) {
    row.drugCode = event.item.id;
    row.drugCodeDisplay = event.item.name;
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
          this.BindMasterDataUOM(term)
            .then(() => {
              resolve(this.DrugCodeListData);
              return this.DrugCodeListData;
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
        this.DrugService.fetchOdata("contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName")
      ]).then(function (response) {
        current.DrugCodeListData = response[0].value;
        resolve();
      });
    });
  }

  editDataBind(event: any) {
    this.DrugService.fetchOdata("id in(" + event.drugCode + ")", "").then((response: any) => {
      event.drugCode = response.value[0];
    });
  }

  getDataDrugCode() {
    if(this.drugMixtureList.dataSource.data.length > 0) {
      var drugCode = this.drugMixtureList.dataSource.data.map(x => x.drugCode);
      this.DrugService.fetchOdata("id in(" + drugCode + ")", "").then((response: any) => {
        response.value.forEach(element => {
          element.displayName = element.displayName;
        });
        this.DrugCodeListData = response.value;
      });

    }
  }

}

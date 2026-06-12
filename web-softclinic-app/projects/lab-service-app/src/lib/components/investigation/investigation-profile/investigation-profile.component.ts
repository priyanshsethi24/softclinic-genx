import { Component, OnInit, ViewChild, Input } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { InlineEditableTableComponent, CommonDropdownModel, CommonMethod, ResourceTranslationService } from 'pck-general-components';
import { InvestigationHierarchyModel } from '../../../models/investigation-hierarchy-model';
//import { InvestigationService } from '../../../services/investigation-service';
import { NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { Observable, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { InvestigationService } from '../../../services/investigation-service';
import { SharedService } from '../../../services/shared.service';



@Component({
  selector: 'lab-investigation-profile',
  templateUrl: './investigation-profile.component.html',
  styleUrls: ['./investigation-profile.component.scss']
})
export class InvestigationProfileComponent implements OnInit {
  @ViewChild('Profile', { static: true })
  public Profile: InlineEditableTableComponent;
  InvestigationData: CommonDropdownModel[];
  @Input() data: InvestigationHierarchyModel[] = [];
  @Input() item: InvestigationHierarchyModel;

  @ViewChild(NgbTypeahead, { static: true }) ngbTypeahead: NgbTypeahead;

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;

  formGroup = new FormGroup({
    Sequence: new FormControl(null)
  });
  InvestigationDataDisplay: any;
  constructor(private investigationService: InvestigationService,
    public common: CommonMethod,
    public sharedService: SharedService,
    public translationService: ResourceTranslationService) { }

  ngOnInit() {
    this.bindcompo().then(() => {
      this.InvestigationNameEditData();
    });
  }
  public bindcompo(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.Profile.bind(() =>
        new Promise((resolve, reject) => {
          resolve(this.data);
        })
      );
      this.Profile.validateRow = ((row: InvestigationHierarchyModel) => {
        var existingType = this.Profile.dataSource.data.filter((x) => x.childInvestigation === row.childInvestigation);
        if(existingType.length > 1) {
          return this.translationService.translate("PatientOrder.OrderItemAddedValidation");
          // return 'Selected Investigation already added.';
        }
        //return;

        if(row.childInvestigation == "00000000-0000-0000-0000-000000000000" || row.childInvestigation == null) {
          return this.translationService.translate("Investigation.InvestigationValidation");
        }

      });
      resolve();
      this.Profile.refresh();
    })
  }

  getInvestigationName(id: string) {
    if (this.InvestigationDataDisplay == undefined || this.InvestigationDataDisplay == null || this.InvestigationDataDisplay.length <= 0) { return ""; }
    return this.InvestigationDataDisplay.find(x => x.id === id) ? this.InvestigationDataDisplay.find(x => x.id === id).displayName : "";
  }

  public getData() {
    var data = this.Profile.dataSource.data;
    return data
  }

  onInvestigationNameSelection(event, row) {
    row.childInvestigation = event.item.id;

  }

  public additem() {
    let item = new InvestigationHierarchyModel();
    item.id = undefined;
    item.childInvestigation = undefined;
    item.sequence = this.Profile.dataSource.data.length + 1
    this.Profile.addItem(item);
  }

  getSRNumber() {
    let TableRecord = this.Profile.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.srNo; }));
    }
    return srno + 1;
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
              resolve(this.InvestigationData);
              return this.InvestigationData;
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
        this.investigationService.BindInv(term, '6007ef27-a43a-489a-baaf-92f88e432338')
      ]).then(function (response) {
        current.InvestigationData = current.investigationService.investigationData;
        resolve();
      });
    });
  }

  InvestigationNameEditData() {
    var data = this.Profile.dataSource.data;
    if(data.length > 0) {
      this.Profile.dataSource.data.forEach(element => {
        if (typeof (element.childInvestigation) != "string") {
          element.childInvestigation = element.childInvestigation.id;
        }
      });

      var ids = this.Profile.dataSource.data.map(x => x.childInvestigation);
      this.sharedService.getInvestigationData(ids).then((response: any) => {
        this.InvestigationDataDisplay = response;
      });
    }
  }

  Edititem(edititem: any) {
    this.InvestigationNameEditData();
  }
  editDataBind(event: any) {
    this.sharedService.getInvestigationData(event.childInvestigation).then((response: any) => {
      event.childInvestigation = response[0];
    });
  }
}

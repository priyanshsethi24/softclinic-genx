import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { ChiefComplaintsService } from '../../../../../../lib/services/chief-complaints-service';
import { CommonDropdownModel, ResourceTranslationService } from 'pck-general-components';
import { Observable, of, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, tap, switchMap, catchError, merge, count, map } from 'rxjs/operators';
import { ChiefComplaintsListComponent } from '../chief-complaints-list/chief-complaints-list.component';


@Component({
  selector: 'cpoe-chief-complaints-history',
  templateUrl: './chief-complaints-history.component.html',
  styleUrls: ['./chief-complaints-history.component.scss']
})
export class ChiefComplaintsHistoryComponent implements OnInit, OnChanges {
  @Output() sendData = new EventEmitter();
  @Output() onCancelClick = new EventEmitter();
  @ViewChild('chiefComplaintslist', { static: false })
  public ChiefComplaintslistComponnet: ChiefComplaintsListComponent;
  constructor(
    public translationService: ResourceTranslationService,
    public chiefComplaintsService: ChiefComplaintsService
  ) { }
  complain: string;
  chiefComplain: string;
  chiefComplainPrevious: string;
  @Input() chiefComplaints: any;
  @Input() patientId: string = "";
  @Input() visitId: string = "";
  @Input() ChiefEntryVisible: boolean = false;
  addCustomUser = (term) => ({ id: term, name: term });
  chifCompaitsData: CommonDropdownModel[] = [];
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;

  ngOnInit() {
    this.chiefComplain = this.translationService.translate("ChiefComplainHistory.ChiefComplain");
    this.chiefComplainPrevious = this.translationService.translate("ChiefComplainHistory.ChiefComplainPrevious");
    this.chiefComplaintsService.fetchOdata("", "").then((response: any) => {
      this.chifCompaitsData = response.value;
    });
  }
  customSearchFn(term: string, item: any) {
    term = term.toLocaleLowerCase();
    return item.name.toLocaleLowerCase().indexOf(term) > -1;
  }
  getData() {
    return this.chiefComplaints
  }

  returnChildChiefComplaintsValue(event) {
    this.chiefComplaints = event;
    this.sendData.emit(event);
  }
  ngOnChanges(changes: SimpleChanges) {
    if(changes.visitId.currentValue != undefined) {
      this.ChiefComplaintslistComponnet.prepareDataSource();
      this.ChiefComplaintslistComponnet.tableComponent.refresh();
    }
  }
  onCloseClick() {
    this.onCancelClick.emit();
  }
}

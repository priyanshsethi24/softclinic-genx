import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, TableComponent } from 'pck-general-components';
import { PatientConsultationSoapNotesService } from '../../../../../../lib/services/patient-consultation-soap-notes-service';

@Component({
  selector: 'cpoe-assesment-list',
  templateUrl: './assesment-list.component.html',
  styleUrls: ['./assesment-list.component.scss']
})
export class AssesmentListComponent implements OnInit, OnChanges {
  @Output() OnSelectClick = new EventEmitter();
  @ViewChild('listTable', { static: true })
  public tableComponent: TableComponent;
  @Input() assesementAndPlan: any;
  assesementAndPlanList: CommonDropdownModel[] = [];
  constructor(public patientConsultationSoapNotesService: PatientConsultationSoapNotesService,
    private datepipe: DatePipe,
    private commonmethod: CommonMethod) { }

  ngOnInit() {
    // this.prepareDataSource();
  }
  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if(this.assesementAndPlan) {
            this.assesementAndPlan.forEach(ele => {
              var date = this.datepipe.transform(new Date(this.assesementAndPlan.soapNotesDate), this.commonmethod.datepipeFormat)
              this.assesementAndPlanList.push({ name: date, displayName: ele, id: ele });
            })
            resolve(this.assesementAndPlanList);
          }
        })
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
    // this.prepareDataSource();
    console.log(this.assesementAndPlan);
  }
  OnDivClick() {
    this.OnSelectClick.emit();
  }
}

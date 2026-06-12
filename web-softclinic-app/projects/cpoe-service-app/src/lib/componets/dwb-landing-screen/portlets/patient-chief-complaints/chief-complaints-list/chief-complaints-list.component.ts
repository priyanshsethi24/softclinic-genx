import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ChiefComplaintsService } from '../../../../../../lib/services/chief-complaints-service';
import { CommonDropdownModel, CommonMethod, TableComponent } from 'pck-general-components';
import { PatientConsultationSoapNotesService } from '../../../../../../lib/services/patient-consultation-soap-notes-service';
import { PatientConsultationSoapNotesModel } from '../../../../../../lib/models/patient-consultation-soap-notes-model';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'cpoe-chief-complaints-list',
  templateUrl: './chief-complaints-list.component.html',
  styleUrls: ['./chief-complaints-list.component.scss']
})
export class ChiefComplaintsListComponent implements OnInit {
  @ViewChild('listTable', { static: true })
  public tableComponent: TableComponent;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  modalReference: NgbModalRef;
  chiefComplaintsList: CommonDropdownModel[] = [];
  complain: CommonDropdownModel[] = [];
  @Input() patientId: string = "";
  @Input() visitId: string = "";
  @Output() OnSelectClick = new EventEmitter();
  @Input() chiefComplaints: any;
  constructor(
    public chiefComplaintsService: ChiefComplaintsService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService,
    private datepipe: DatePipe,
    private commonmethod: CommonMethod
  ) { }

  ngOnInit() {
    this.prepareDataSource();
  }
  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.BindMasterData()
            .then(() => {
              this.complain = [];
              if(this.chiefComplaints) {
                this.chiefComplaints.forEach(ele => {
                  const termino = this.chiefComplaintsList.find(
                    (x) => x.id === ele
                  );
                  var date = this.datepipe.transform(new Date(this.chiefComplaints.soapNotesDate), this.commonmethod.datepipeFormat)

                  if(termino) {
                    this.complain.push({ name: date, displayName: termino.displayName, id: termino.id });
                  }
                })
                resolve(this.complain);
              }
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if(current.chiefComplaintsList ||
        current.chiefComplaintsList.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.chiefComplaintsService.fetchOdata("", ""),

        ]).then(function (response: any) {
          current.chiefComplaintsList = response[0].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  OnDivClick() {
    this.OnSelectClick.emit();
  }
}

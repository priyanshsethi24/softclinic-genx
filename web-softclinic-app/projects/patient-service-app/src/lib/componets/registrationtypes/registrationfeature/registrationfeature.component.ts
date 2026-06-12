import { Component, ViewChild, Input, OnInit } from "@angular/core";
import { CommonMethod, InlineEditableTableComponent } from 'pck-general-components';
import { CommonDropdownModel } from 'pck-general-components';
import { RegistrationparaminfodetailModel } from '../../../models/registrationparaminfodetail-model';
import { RegistrationtypeService } from '../../../services/registrationtype-service';

@Component({
  selector: 'psa-registrationfeature',
  templateUrl: './registrationfeature.component.html',
  styleUrls: ['./registrationfeature.component.scss']
})
export class RegistrationfeatureComponent implements OnInit {

  @Input() data: RegistrationparaminfodetailModel[] = [];
  @Input() submitted: boolean;

  @ViewChild('stateTable', { static: true })
  public tableComponent: InlineEditableTableComponent;
  public applicableVisitTypeList: CommonDropdownModel[] = [];

  constructor(private registrationtypeService: RegistrationtypeService,
      public common: CommonMethod
    ) {
  }
  ngOnInit() {
    this.bindApplicableVisitTpeList();
    this.fetchData();
  }

  public fetchData() {
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        var sortedData = this.data.sort((n1, n2) => {
          if(n1.srno > n2.srno) {
            return 1;
          }
          if(n1.srno < n2.srno) {
            return -1;
          }
          return 0;
        });
        resolve(sortedData);
        // resolve(this.data);
      })
    );
  }
  public refreshData() {
    this.tableComponent.refresh();
  }
  public getData() {
    const data = this.tableComponent.dataSource.data;
    console.log('tableComponent.dataSource.data - ', data);
    return data;
  }
  private bindApplicableVisitTpeList() {
    this.registrationtypeService.fetch_Enum("ApplicableVisitType").then((response) => {
      this.applicableVisitTypeList = response;
    });
  }
  bindEnable(row, param) {
    if(param == 'enable') {
      if(row.enable == true) {
        row.enableDisplay = "True";
      }
      else {
        row.enableDisplay = "False";
      }
    } else {
      if(row.expand == true) {
        row.expandDisplay = "True";
      }
      else {
        row.expandDisplay = "False";
      }
    }
  }

  // private bindApplicableVisitTpeList() {
  //   this.sharedService.getApplicableVisitType("", "").then((response: any) => {
  //     this.applicableVisitTypeList = response.value;
  //   });
  // }

  getApplicableVisitTypeName(id: string) {
    if (this.applicableVisitTypeList.length > 0)
      return this.applicableVisitTypeList.find(x => x.id === id).displayName;
    //return id;
  }
}


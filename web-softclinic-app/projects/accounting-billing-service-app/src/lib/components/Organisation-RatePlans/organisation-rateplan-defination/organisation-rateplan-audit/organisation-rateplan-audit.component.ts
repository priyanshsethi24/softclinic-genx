import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { InlineEditableTableComponent } from 'pck-general-components';

@Component({
  selector: 'acc-organisation-rateplan-audit',
  templateUrl: './organisation-rateplan-audit.component.html',
  styleUrls: ['./organisation-rateplan-audit.component.scss']
})
export class OrganisationRateplanAuditComponent implements OnInit {

  @ViewChild("audittable", { static: true }) public AudittableData: InlineEditableTableComponent;
  auditData: Array<{ SrNo: string, DateAndTiem: string, DocumentStatus: string, DocumentBy: string, ModifiedFieldWithData: string }>;
  AuditformGroup: FormGroup;

  constructor(private router: Router) { }

  ngOnInit(): void {
    this.getDocuuments();
    this.AudittableData.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.auditData);
      })
    );
  }
  getDocuuments() {
    this.auditData = [
      {
        SrNo: "1",
        DateAndTiem: "21-April-2020 10:40AM",
        DocumentStatus: "Created",
        DocumentBy: "Mr.Bala Krishna Samyajula",
        ModifiedFieldWithData: "Contract Organisation Created"
      },
      {
        SrNo: "2",
        DateAndTiem: "21-April-2020 10:40AM",
        DocumentStatus: "Created",
        DocumentBy: "Mr.Bala Krishna Samyajula",
        ModifiedFieldWithData: "Contract Organisation Created"

      },
    ]
  }

  close() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }


}

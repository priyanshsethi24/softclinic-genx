import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { InlineEditableTableComponent } from 'pck-general-components';

@Component({
  selector: 'acc-contract-organisation-audit',
  templateUrl: './contract-organisation-audit.component.html',
  styleUrls: ['./contract-organisation-audit.component.scss']
})
export class ContractOrganisationAuditComponent implements OnInit {

  @ViewChild("audittable", { static: true }) public AudittableData: InlineEditableTableComponent;
  auditData: Array<{ DateAndTiem: string, DocumentStatus: string, DocumentBy: string, ModifiedFieldWithData: string }>;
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
        DateAndTiem: "21-April-2020 10:40AM",
        DocumentStatus: "Created",
        DocumentBy: "Mr.Bala Krishna Samyajula",
        ModifiedFieldWithData: "Contract Organisation Created"
      },
      {
        DateAndTiem: " ",
        DocumentStatus: " ",
        DocumentBy: " ",
        ModifiedFieldWithData: "  "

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

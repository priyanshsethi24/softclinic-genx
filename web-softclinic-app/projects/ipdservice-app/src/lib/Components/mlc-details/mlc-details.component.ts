import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ResourceTranslationService } from 'pck-general-components';
import { CommonWidth } from '../../models/common-width';

@Component({
  selector: 'ipd-mlc-details',
  templateUrl: './mlc-details.component.html'
})
export class MLCDetailsComponent implements OnInit {
  @ViewChild('listTable', { static: false }) listTable: any;

  tableListName = 'MLCDetailsList';
  actionColumns: any[] = [];
  common = new CommonWidth();

  constructor(
    private router: Router,
    public translationService: ResourceTranslationService
  ) { }

  ngOnInit(): void {
    this.initializeActionColumns();
  }

  initializeActionColumns() {
    this.actionColumns = [
      {
        columnTitle: 'Common.Edit',
        columnIcon: 'edit',
        columnAction: 'edit',
        columnClass: 'btn-primary'
      },
      {
        columnTitle: 'Common.Delete',
        columnIcon: 'delete',
        columnAction: 'delete',
        columnClass: 'btn-danger'
      }
    ];
  }

  create() {
    this.router.navigate(['/mlc-details/detail']);
  }

  onFilterSelect(event: any) {
    if (event.action === 'edit') {
      this.router.navigate(['/mlc-details/detail', event.data.id]);
    }
  }
}

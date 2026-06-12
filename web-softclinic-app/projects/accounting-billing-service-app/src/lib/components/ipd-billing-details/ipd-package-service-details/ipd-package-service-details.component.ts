import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'acc-ipd-package-service-details',
  templateUrl: './ipd-package-service-details.component.html',
  styleUrls: ['./ipd-package-service-details.component.css']
})
export class IpdPackageServiceDetailsComponent implements OnInit {
  @Input() selectedPackageRow: any;
  @Input() serviceListData: any[] = [];
  @Output() closeModal = new EventEmitter();

  @ViewChild("serviceTable", { static: true }) public serviceTable: InlineEditableTableComponent;

  filteredData: any[] = [];

  constructor() { }

  ngOnInit(): void {
    console.log('Selected Package Row:', this.selectedPackageRow);
    console.log('Service List Data:', this.serviceListData);
    if(this.selectedPackageRow && this.serviceListData) {
      this.filteredData = this.serviceListData.filter(x =>
        x.packageId === this.selectedPackageRow.packageId &&
        x.packageName !== undefined &&
        x.packageName !== null
      );
    }
  }

  ngAfterViewInit() {
    if(this.serviceTable) {
      this.serviceTable.bind(() => Promise.resolve(this.filteredData));
      this.serviceTable.refresh();
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.closeModal.emit();
  }

}

import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ErrorResponse } from 'pck-api';
import { CommonDropdownModel, InlineEditableTableComponent } from 'pck-general-components';
import { PackageDetailsModel } from '../../models/package-details-model';

@Component({
  selector: 'psa-package-details',
  templateUrl: './package-details.component.html',
  styleUrls: ['./package-details.component.scss']
})
export class PackageDetailsComponent implements OnInit {
  public packageTypeData: CommonDropdownModel[] = [];

  @ViewChild('patientPackageDetail', { static: true })
  public PackageDetailList: InlineEditableTableComponent;

  @Input() data: PackageDetailsModel[] = [];

  public errors: ErrorResponse[] = [];

  constructor() { }

  ngOnInit() {
    this.fetchData();
  }

  public fetchData() {
    this.PackageDetailList.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.data);
      })
    );
  }

  public getData() {
    const data = this.PackageDetailList.dataSource.data;
    console.log('tableComponent.dataSource.data - ', data);
    return data;
  }

  getpackageTypeName(id: string) {
    return this.packageTypeData.find(x => x.id === id)?.name;
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }

  public additem() {
    let item = new PackageDetailsModel();

    item.id = undefined;
    item.packageTypeId = undefined;
    item.isSelected = false;
    item.packageCode = null;
    item.packageName = null;
    item.orderDate = new Date();

    this.PackageDetailList.addItem(item);
  }
}

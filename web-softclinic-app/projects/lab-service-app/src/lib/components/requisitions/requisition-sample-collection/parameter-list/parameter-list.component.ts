import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { InlineEditableTableComponent } from 'pck-general-components';

@Component({
  selector: 'lab-parameter-list',
  templateUrl: './parameter-list.component.html',
  styleUrls: ['./parameter-list.component.css']
})
export class ParameterListComponent implements OnInit {

  @Input() parmeterData: any;

  @ViewChild('parameterEntryTable', { static: true })
  public parameterEntryTable: InlineEditableTableComponent;

  constructor() { }

  ngOnInit(): void {
    this.prepareDataSource()
  }

  prepareDataSource() {
    this.parameterEntryTable.bind(() =>
      new Promise((resolve, reject) => {
        const keyName = 'ParameterName';  // Define the key name
        const keyNameTwo = 'seq';  // Define the key name

        // Split the string by commas and map to key-value pairs
        const keyValuePairs = this.parmeterData.parameterName.split(',').map((value, index) => ({
          [keyNameTwo]: index + 1,
          [keyName]: value.trim()  // Store each value with the key 'ParameterName'
        }));
        resolve(keyValuePairs);
      })
    )
  }

}

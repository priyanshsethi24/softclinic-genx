import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { CommonDropdownModel, InlineEditableTableComponent, MatSelectComponent } from 'pck-general-components';
import { DepartmentsModel } from '../../model/departments-model';
import { LocationModel } from '../../model/location-model';
import { SharedService } from '../../service/shared.service';

@Component({
  selector: 'user-location',
  templateUrl: './location.component.html',
  styleUrls: ['./location.component.css']
})
export class LocationComponent implements OnInit {
  @Input() item: LocationModel[];
  @Input() isEdit: boolean;
  @ViewChild('stateTable', { static: true })
  public tableComponent: InlineEditableTableComponent;
  locationData: any = [];
  locationTypeData: any;

  constructor(
    private sharedservice: SharedService,
  ) { }

  ngOnInit() {
    this.bindcompo();
  }

  selectClick(row) {
    row.selectAll = !row.selectAll;
    this.tableComponent.checkForIsChecked.next(undefined)
  }

  public bindcompo(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.tableComponent.bind(() =>
        new Promise((resolve, reject) => {
          this.BindMasterData()
            .then(() => {
              if(this.isEdit) {
                this.locationData.forEach(ele => {
                  if (!this.item.some(e => e.locationId === ele.id)) {
                    var location = this.locationData.find(x => x.id == ele.id)
                    if(location) {
                      var locationObj = new LocationModel();
                      locationObj.id = undefined;
                      locationObj.locationId = location.id;
                      locationObj.userid = ele.userid;
                      locationObj.selectAll = false;
                      locationObj.name = location.displayName;
                      locationObj.locationTypeId = location.locationTypeId
                      this.item.push(locationObj)
                    }
                  }
                });
                this.item.forEach(element => {
                  var location = this.locationData.find(x => x.id == element.locationId)
                  if(location) {
                    element.name = location.displayName;
                  }
                  const locationList = this.locationTypeData.find(
                    (x) => x.id === element.locationTypeId
                  );
                  if(locationList) {
                    element.locationTypeId = locationList.displayName;
                  }
                });
                resolve(this.item);
              } else {
                this.locationData.forEach((element: LocationModel) => {
                  element.locationId = element.id;
                  element.id = undefined;
                  element.selectAll = false;
                  const locationList = this.locationTypeData.find(
                    (x) => x.id === element.locationTypeId
                  );
                  if(locationList) {
                    element.locationTypeId = locationList.displayName;
                  }
                });
                this.item = this.locationData;
              }
              resolve(this.item);
            });
        })
      );
      resolve();
      this.tableComponent.refresh();
    })
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if ((!current.locationData || current.locationData.length == 0)
        || (!current.locationTypeData || current.locationTypeData.length == 0)
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getlocationList("(locationTypeId eq 'FLOOR' or locationTypeId eq 'UNIT' or locationTypeId eq 'CLINIC' or locationTypeId eq 'SPECIFICAREA' or locationTypeId eq 'STORE' or locationTypeId eq 'SAMPLELOCATION' or locationTypeId eq 'LABORETORY' or locationTypeId eq 'AREADESK' or locationTypeId eq 'BAYAREA') ", "id, name, displayName, locationTypeId"),
          this.sharedservice.fetch_Enum("LocationType"),
        ]).then(function (response: any) {
          current.locationData = response[0].value;
          current.locationTypeData = response[1];
          resolve();
        });
      }
      else {
        resolve();
      }
    });
  }

  onSelectAllCheckBox(isSelected: boolean) {
    this.item.forEach(element => {
      element.selectAll = isSelected;
    });
  }
}

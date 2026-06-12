import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonDropdownModel, CommonMethod, InlineEditableTableComponent, MaskDateInputComponent, MatSelectComponent } from 'pck-general-components';
import { SharedService } from '../../../services/shared.service';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { OrganisationFacilityDetailsModel } from '../../../models/organisationfacilitydetails-model';

@Component({
  selector: 'acc-contract-organisation',
  templateUrl: './contract-organisation.component.html',
  styleUrls: ['./contract-organisation.component.scss']
})
export class ContractOrganisationComponent implements OnInit {

  @ViewChild("facilitiestable", { static: true }) public Facilitiestable: InlineEditableTableComponent;
  @ViewChild("facilitiestableData", { static: true }) public FacilitiestableData: InlineEditableTableComponent;
  @ViewChild('facilityInactivated', { static: true }) public FacilityInactivated: MatSelectComponent;
  @ViewChild('dateControlDate', { static: false }) dateControlDate: MaskDateInputComponent;
  tableData: Array<{ isCheked: boolean, facilityname: string, followdays: number, routinedays: number }>;
  groupData: any = [];
  facilityData: any = [];
  appConfigData: any = [];
  finalData: any = [];
  employeeData: CommonDropdownModel[] = []
  dropdownSettings: IDropdownSettings = {};
  FacilitiesformGroup: FormGroup = new FormGroup({
    InactivtedBy: new FormControl(""),
    DateandTime: new FormControl(""),
    InactivationReason: new FormControl(""),
    routineDays: new FormControl(""),
    followupDays: new FormControl("")
  });
  disablefield: boolean;
  showAll = true;

  facilityItem: OrganisationFacilityDetailsModel;
  facilityWiseData = [];
  @Input() item: OrganisationFacilityDetailsModel[];
  @Input('employeeData') parentItem;
  @Input() groupCompanyData
  @Output() dataItem = new EventEmitter();
  @Output() employee: EventEmitter<{ field: any, fieldvalue: any }> = new EventEmitter();
  @Output() selectGroupCompanyData: EventEmitter<{ item: any, select: boolean }> = new EventEmitter();

  constructor(public commonmethod: CommonMethod,
    private router: Router,
    public sharedservice: SharedService) { }

  ngOnInit(): void {

    if (this.item == null) {
      this.facilityItem = new OrganisationFacilityDetailsModel();
      this.item = new Array<OrganisationFacilityDetailsModel>();
    }

    console.log(this.groupCompanyData)

    this.sharedservice.getEmployeeList("", "").then((response) => {
      this.employeeData = response.value
    })

    this.sharedservice.getGroupCompanyList("", "").then((response) => {
      this.groupData = response.value
    })

    this.sharedservice.getFacilityList("", "").then((response) => {
      this.facilityData = response.value
    }).then(() => {
      if (this.facilityData.length > 0) {
        this.prepareDataSource(this.item);
        this.Facilitiestable.refresh();
      }
    })

    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "id",
      textField: "displayName",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 2,
      allowSearchFilter: true,
      maxHeight: 100
    };

    console.log(this.parentItem.status)

  }

  onCheckboxValueChange(field, row) {
    // this.facilityItem = row
    // this.facilityItem.isActive = !this.facilityItem.isActive
    // console.log(this.facilityItem)
    // this.dataItem.emit(this.facilityItem)   
    // this.facilityItem = new OrganisationFacilityDetailsModel();
    row.isActive = !row.isActive
    console.log(this.item)
  }

  prepareDataSource(data) {
    this.Facilitiestable.bind(() =>
      new Promise((resolve, reject) => {

        if (data.length > 0) {
          console.log(data)
          data.forEach((ele: OrganisationFacilityDetailsModel) => {
            const stat = this.facilityData.find(x => x.id == ele.facilityId)
            console.log(stat)
            if (stat) {
              ele.name = stat.displayName
            }
          })
          resolve(data)
        }
        else {
          var facilityId = this.facilityData.map(x => x.id)

          if (facilityId.length > 0) {
            this.BindMasterData(facilityId).then(() => {

              // this.facilityData.forEach(x => {
              //   this.appConfigData.forEach(y => {
              //     if (y.facilityId === x.id) {
              //       this.facilityItem = new OrganisationFacilityDetailsModel()
              //       this.facilityItem.name = x.displayName
              //       this.facilityItem.facilityId = x.id
              //       this.facilityItem.routineDays = y.routineDays
              //       this.facilityItem.followupDays = y.followupDays
              //       this.finalData.push(this.facilityItem)
              //     }
              //   })
              // })

              this.facilityData.forEach(x => {
                let found = this.appConfigData.find(y => y.facilityId === x.id)
                if (found) {
                  this.facilityItem = new OrganisationFacilityDetailsModel()
                  this.facilityItem.name = x.displayName
                  this.facilityItem.facilityId = x.id
                  this.facilityItem.routineDays = found.routineDays
                  this.facilityItem.followupDays = found.followupDays
                  this.finalData.push(this.facilityItem)
                }
                else {
                  this.facilityItem = new OrganisationFacilityDetailsModel()
                  this.facilityItem.name = x.displayName
                  this.facilityItem.facilityId = x.id
                  this.finalData.push(this.facilityItem)
                }
              })

            }).then(() => {
              this.item = this.finalData;
              console.log(this.item)
              resolve(this.finalData)
            })
          }
        }
      })
    )
  }

  private BindMasterData(Id): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getApplicationConfigurationData("facilityId in (" + Id + ")", "facilityId,followupDays,routineDays")
      ]).then(function (response: any) {
        current.appConfigData = response[0].value;
        resolve();
      });
    });
  }

  onRoutineDaysChange(field, row) {

    row.routineDays = row.routineDays
  }

  onItemSelect(item: any, select: boolean) {
    this.selectGroupCompanyData.emit({ item: item, select: select })
  }

  edit1(field) {
    console.log(field)
  }

  edit2() {
    console.log("edit2")
  }

  onChange(field, fieldvalue) {
    this.employee.emit({ field: field, fieldvalue: fieldvalue })
  }

  close() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }
}

import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, InlineEditableTableComponent, ResourceTranslationService, TableActionColumn } from 'pck-general-components';
import { AdmissionPackageModel } from '../../../models/directadmission-model';
import { SharedService } from '../../../services/SharedService';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatDatepickerInputEvent } from '@angular/material/datepicker';

export const MY_DATE_FORMATS = {
  parse: {
    dateInput: 'DD/MM/YYYY', // input date format
  },
  display: {
    dateInput: 'DD/MM/YYYY', // date picker input format
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'DD/MM/YYYY',
    monthYearA11yLabel: 'MMMM YYYY',
  },
};

@Component({
  selector: 'ipd-admission-package',
  templateUrl: './admission-package.component.html',
  styleUrls: ['./admission-package.component.css'],
  providers: [
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
  ]
})
export class AdmissionPackageComponent implements OnInit {
  @ViewChild('tableComponent', { static: true }) public tableComponent: InlineEditableTableComponent;
  @Input() item: AdmissionPackageModel[];
  @Input() admissionDate: Date;
  packageMasters: CommonDropdownModel[] = [];
  filteredPackageMasters: CommonDropdownModel[] = [];
  packageTypeMasters: any[] = [];
  uomDurationMasters: any[] = [];
  packageDetail: any;

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        if(row.startDate) {
          const selectedDate = new Date(row.startDate);
          this.filteredPackageMasters = this.packageMasters.filter((x: any) => {
            const effectiveDate = new Date(x.effectiveStartDate);
            return effectiveDate <= selectedDate;
          });
        }
        this.tableComponent.editItem(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if(row.status === "CANCELLED") {
          return false;
        }
        return true;
      },
    },
    {
      icon: "delete",
      title: this.translationService.translate("Common.Cancel"),
      click: (row: any) => {
        this.cancelPackage(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if(row.status === "CANCELLED") {
          return false;
        }
        return true;
      },
    }
  ];

  constructor(public common: CommonMethod,
    public sharedservice: SharedService,
    public translationService: ResourceTranslationService
  ) { }

  ngOnInit(): void {
    this.prepareDataSource();
  }

  public prepareDataSource() {
    this.tableComponent.bind(() => new Promise((resolve) => {
      this.BindmasterData().then(() => {
        this.item.forEach((item: any) => {
          item.packageTypeName = this.getPackageTypeMasterName(item.packageType);
        });
        resolve(this.item);
      });
      this.validateRows();
    }));
    this.tableComponent.refresh();
  }

  BindmasterData() {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getPackageMasterOData("", "id,name,displayName,effectiveStartDate"),
        this.sharedservice.fetchPackageTypeMasterOData("", ""),
        this.sharedservice.getUOMList("uomTypeId eq 'DURATIONPERIOD'", "id,name,displayName", true)
      ]).then(function (response: any) {
        current.packageMasters = response[0].value;
        current.packageTypeMasters = response[1].value;
        current.uomDurationMasters = response[2].value;
        resolve(response);
      });
    });
  }

  onPackageChange(event: any, row: any) {
    this.sharedservice.getPackageDetail(event.value).then(async (response: any) => {
      this.packageDetail = response;

      row.packageType = response.packageType;
      row.packageTypeName = await this.getPackageTypeMasterName(response.packageType);
      row.endDate = this.calculateEndDate(row, Number(response.duration), response.uomDuration);

      this.tableComponent.refresh();
    });
  }

  onDateSelection($event: MatDatepickerInputEvent<Date>, row: any) {
    row.startDate = $event.value;

    const selectedDate = $event.value;
    this.filteredPackageMasters = this.packageMasters.filter((x: any) => {
      const effectiveDate = new Date(x.effectiveStartDate);
      return effectiveDate <= selectedDate!;
    });

    if(row.packageId) {
      const isPackageValid = this.filteredPackageMasters.some(x => x.id === row.packageId);
      if(!isPackageValid) {
        row.packageId = null;
        row.packageType = null;
        row.packageTypeName = '';
        row.endDate = null;
      } else if(this.packageDetail && row.packageId === this.packageDetail.id) {
        row.endDate = this.calculateEndDate(row, Number(this.packageDetail.duration), this.packageDetail.uomDuration);
      }
    }

    this.tableComponent.refresh();
  }

  public additem() {
    this.tableComponent.addItem(new AdmissionPackageModel());
  }

  getPackageName(id: string) {
    if (id === undefined || this.packageMasters === undefined)
      return "";
    else {
      var data = this.packageMasters.find(x => x.id === id);
      if(data) {
        return data.displayName;
      } else
        return ""
    };
  }

  getPackageTypeMasterName(id: string) {
    if (id === undefined || this.packageTypeMasters === undefined)
      return "";
    else {
      var data = this.packageTypeMasters.find(x => x.id === id);
      if(data) {
        return data.name;
      } else
        return ""
    };
  }

  cancelPackage(row: any) {
    var confirmText = this.translationService.translate("Common.AreYouSure");
    Swal.fire({
      title: 'Warning',
      text: confirmText,
      icon: 'question',
      cancelButtonText: "<label>No</label>",
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: "Yes",
    }).then((result) => {
      if(result.value) {
        var reasonText = this.translationService.translate("Package.ReasonForCancellation");
        Swal.fire({
          title: 'Warning',
          icon: 'question',
          text: reasonText,
          input: 'text',
          showCancelButton: false
        }).then((result) => {
          if(result.value) {
            row.status = "CANCELLED";
            row.description = result.value;
          }
        });
      }
    });
  }

  calculateEndDate(row: any, duration: number, UOM: string): Date {
    UOM = this.uomDurationMasters.find((x: any) => x.id === UOM)?.name || UOM;
    const currentDate = new Date(row.startDate);
    let endDate = new Date(currentDate);

    switch (UOM.toLowerCase()) {
      case 'day':
        endDate.setDate(currentDate.getDate() + duration);
        break;

      case 'week':
        endDate.setDate(currentDate.getDate() + duration * 7);
        break;

      case 'month':
        endDate.setMonth(currentDate.getMonth() + duration);
        break;

      case 'year':
        endDate.setFullYear(currentDate.getFullYear() + duration);
        break;

      default:
        console.error('Unknown UOM');
        break;
    }

    return endDate;
  }

  validateRows() {
    this.tableComponent.validateRow = ((row: any) => {
      if(row.startDate === undefined || row.startDate == null) {
        return this.translationService.translate("Package.PackageStartDateRequired");
      }

      if(row.packageId === undefined || row.packageId == null) {
        return this.translationService.translate("Package.PackageRequired");
      }

      if(this.admissionDate) {
        const selectedDate = new Date(row.startDate);
        const admissionDate = new Date(this.admissionDate);

        // Reset the time portion of both dates to 00:00:00 to compare only the date part
        selectedDate.setHours(0, 0, 0, 0); // Set time to 00:00:00
        admissionDate.setHours(0, 0, 0, 0); // Set time to 00:00:00
        if(selectedDate < admissionDate) {
          return this.translationService.translate("Package.PackageStartDateLessThanAdmissionDate");
        }
      }

      const isDuplicate = this.item.some((element: any) => {
        return element.packageId === row.packageId && element.rowIdentifier !== row.rowIdentifier;
      });
      if(isDuplicate) {
        return this.translationService.translate("Package.PackageAlreadyExists");
      }

      // Check for date range overlap with existing packages
      if(row.startDate && row.endDate) {
        const newStartDate = new Date(row.startDate);
        const newEndDate = new Date(row.endDate);

        const hasOverlap = this.item.some((element: any) => {
          // Skip comparing with itself or cancelled packages
          if(element.rowIdentifier === row.rowIdentifier || element.status === "CANCELLED") {
            return false;
          }

          if(element.startDate && element.endDate) {
            const existingStartDate = new Date(element.startDate);
            const existingEndDate = new Date(element.endDate);

            // Check if date ranges overlap
            return (
              (newStartDate <= existingEndDate && newStartDate >= existingStartDate) || // New start date falls within existing range
              (newEndDate <= existingEndDate && newEndDate >= existingStartDate) || // New end date falls within existing range
              (newStartDate <= existingStartDate && newEndDate >= existingEndDate) // New range completely covers existing range
            );
          }
          return false;
        });

        if(hasOverlap) {
          return this.translationService.translate("Package.DateRangeOverlapsWithExistingPackage");
        }
      }
    });
  }

}


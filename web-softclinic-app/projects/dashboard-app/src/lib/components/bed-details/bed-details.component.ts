import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import {
  CommonMethod,
  CsvExportService,
  Filter,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import { HttpResponse } from "@angular/common/http";
import { DatePipe } from "@angular/common";

@Component({
  selector: "widget-bed-details",
  templateUrl: "./bed-details.component.html",
  styleUrls: ["./bed-details.component.css"],
})
export class BedDetailsComponent implements OnInit {
  @Input() tableListName: string = "Bed-Details-list";
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;

  @Input() facilityId: string;

  constructor(
    public sharedService: SharedService,
    private datepipe: DatePipe,
    private commonmethod: CommonMethod,
    private spinner: NgxSpinnerService,
    private csvexportservice: CsvExportService
  ) {}

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === 'E') {
      event.preventDefault();
      this.ExportCSV(event);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      const modal = document.querySelector('.modal.show');
      if (modal) {
        const closeButton = modal.querySelector('button.close') as HTMLElement;
        if (closeButton) {
          closeButton.click();
        }
      }
    }
  }

  ngOnInit(): void {
    this.prepareDataSource();
  }

  async ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    const response = await this.ProcessDataMapping(filter);
    this.csvexportservice.exportFileData(
      this.infodetailColumns,
      response.body,
      "",
      "Total Bed Details"
    );
  }

  prepareDataSource(): void {
    this.spinner.show("Bedspinner");

    this.tableComponent.bind(
      (filter: Filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            this.spinner.hide("Bedspinner");
            resolve(response);
          });
        })
    );
    // this.tableComponent.refresh();
  }

  ProcessDataMapping(filter): Promise<any> {
    return new Promise((resolve, reject) => {
      const fid = this.facilityId;
      this.sharedService
        .fetchGetTotalBeddata(filter, fid)
        .then((response: HttpResponse<any>) => {
          const transformedData = {
            ...response,
            body: response.body.map(this.transformServiceGroupData.bind(this)),
          };
          resolve(transformedData);
        })
        .catch((error) => {
          console.error("Error fetching service group data:", error);
          reject(error);
        });
    });
  }

  transformServiceGroupData(item: any): any {
    return {
      wardName: item.wardName,
      bedTypeName: item.bedTypeName,
      bedName: item.bedName,
    };
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "AdmissionandDischarge.WardName",
      name: "wardName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.BedTypeName",
      name: "bedTypeName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.BedName",
      name: "bedName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}

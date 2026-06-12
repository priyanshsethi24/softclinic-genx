import { Component, ViewChild, Inject, ElementRef } from "@angular/core";
import { Filter, InlineEditableTableComponent, TableActionColumn, CommonDropdownModel, CommonMethod } from 'pck-general-components';
import { PublicRestService, EnvironmentService } from 'pck-api';
import { HttpResponse } from '@angular/common/http';
import { PreviewService } from 'pck-general-components';
import { FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: "test-mat-inline-editable-table.component",
  templateUrl: "./test-mat-inline-editable-table.component.html",
})
export class TestMatInlineEditableTableComponent {

  @ViewChild('stateTable', { static: true })
  private tableComponent: InlineEditableTableComponent;

  @ViewChild("printelement", { static: true }) printelement: ElementRef;

  private data: TestDTO[] = [];
  public countryList: CommonDropdownModel[] = [];

  public actionColumns: TableActionColumn[] = [
    // {
    //   icon: "print",
    //   title: "Print",
    //   click: (row: any) => {
    //     console.log(row);
    //     window.print();
    //   },
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // }
  ];

  formGroup = new FormGroup({
    code: new FormControl("", Validators.required),
    name: new FormControl("", Validators.required),
    displayName: new FormControl("", Validators.required),
    countryId: new FormControl("", Validators.required),
    isActive: new FormControl("", Validators.required)
  });

  constructor(@Inject(PublicRestService) public publicRestService: PublicRestService,
    @Inject(EnvironmentService) public environmentData: EnvironmentService,
    @Inject(PreviewService) public previewService: PreviewService,
    public common: CommonMethod,
    public hostElement: ElementRef) {
  }

  ngOnInit() {
    this.bindCountryList();
    this.fetchData();

    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.data);
      })
    );

    this.tableComponent.bindFooterRow(() =>
      new Promise((resolve, reject) => {
        var footerRow: any = {};
        footerRow['id'] = "footer";
        footerRow['code'] = "footer";
        footerRow['name'] = "footer";
        footerRow['displayName'] = "footer";
        footerRow['countryId'] = "footer";
        footerRow['isActive'] = "footer";
        resolve(footerRow);
      })
    );

    this.tableComponent.validateRow = ((row: any) => {
      return '';
    });
  }

  private bindCountryList() {
    let india = new CommonDropdownModel();
    india.id = "c5f3db7a-b4ca-48e0-960f-ae69cc6c0562";
    india.name = "IND";
    india.displayName = "India";
    this.countryList.push(india);
    let usa = new CommonDropdownModel();
    usa.id = "fe68a587-92c1-47fc-b249-04e70ebdd744";
    usa.name = "USA";
    usa.displayName = "United state of America";
    this.countryList.push(usa);
  }

  getCountryName(id: string) {
    if (id)
      return this.countryList.find(x => x.id === id).displayName;
    return '';
  }

  private fetchData() {
    const filter = new Filter(0, 15);
    let url = this.environmentData.commonServiceUrl + `/test?` + filter.getQueryString();

    this.publicRestService.getResponse<TestDTO[]>(url)
      .then((response: HttpResponse<TestDTO[]>) => {
        this.data = response.body;
        this.tableComponent.refresh();
      })
      .catch((reason) => {
      });
  }

  public viewdata() {
    console.log('tableComponent.dataSource.data - ', this.tableComponent.dataSource.data);
  }

  public additem() {
    let item = new TestDTO();
    item.id = "123";
    item.name = "some name";
    item.code = "some code";
    item.displayName = "some display name";
    item.status = "Active";
    item.isActive = true;
    item.countryId = "c5f3db7a-b4ca-48e0-960f-ae69cc6c0562";
    this.tableComponent.addItem(item);
  }

  public print(e) {
    e.preventDefault();
    // var content = this.hostElement.nativeElement.outerHTML;
    // var content = this.hostElement.nativeElement.innerHTML;
    var content = this.printelement.nativeElement.innerHTML;
    // console.log(content);
    this.previewService.show(content);
  }
  rowEdit(e) {
  }
}

export class TestDTO {
  id: string;
  code: string;
  name: string;
  displayName: string;
  status: string;
  isActive: boolean;
  countryId: string;
}
import { Component, OnInit, Input, ViewChild } from "@angular/core";
import { ServiceTerminologyAreaService } from "../../services/service-terminology-area-service";
import { ServiceTerminologyAreaModel } from "../../models/service-terminology-area-model";
import {
  CommonDropdownModel,
  InlineEditableTableComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { ActivatedRoute } from "@angular/router";
import { DepartmentService } from "../../services/department-service";
import { CommonService } from "../../services/common-service";
import { FormGroup } from '@angular/forms';
import { TerminologyCodificationsMasterService } from '../../services/terminology-codifications-master-service';

@Component({
  selector: "cmn-service-terminology-areas-detail",
  templateUrl: "./service-terminology-areas-detail.component.html",
  styleUrls: ["./service-terminology-areas-detail.component.scss"],
})
export class ServiceTerminologyAreasDetailComponent implements OnInit {
  @ViewChild('serviceTerminology', { static: true })
  public serviceTerminology: InlineEditableTableComponent;
  @Input() data: ServiceTerminologyAreaModel[] = [];
  @Input()
  item: ServiceTerminologyAreaModel;
  @Input() ServiceTerminologyAreaformGroup: FormGroup;
  @Input() submitted: boolean;
  ServicefacilityNameData: CommonDropdownModel[] = [];
  DepartmentData: CommonDropdownModel[] = [];
  TerminologyTypeData: CommonDropdownModel[] = [];
  constructor(
    private serviceTerminologyAreaService: ServiceTerminologyAreaService,
    private route: ActivatedRoute,
    private departmentService: DepartmentService,
    public translationService: ResourceTranslationService,
    private commonService: CommonService,
    private terminologyCodificationsMasterService: TerminologyCodificationsMasterService
  ) { }

  ngOnInit() {
    this.departmentService.fetch_Enum("DepartmentType").then((response) => {
      this.DepartmentData = response;
    });
    this.terminologyCodificationsMasterService
      .fetchOdata("", "")
      .then((response: any) => {
        this.TerminologyTypeData = response.value;
      });
    this.bindcompo();
  }

  public bindcompo() {
    this.serviceTerminology.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.data);
      })
    );
    this.serviceTerminology.refresh();
  }

  getTerminologyName(id: string) {
    // if(id === undefined) {
    //   return;
    // } else {
    //   return this.TerminologyTypeData.find(x => x.id === id).displayName;
    // }

    if (this.TerminologyTypeData == undefined || this.TerminologyTypeData == null || this.TerminologyTypeData.length <= 0) { return ""; }
    return this.TerminologyTypeData.find(x => x.id === id) ? this.TerminologyTypeData.find(x => x.id === id).displayName : "";
  }

  public getData() {
    return this.serviceTerminology.dataSource.data;
  }

  public setData(data) {
    this.serviceTerminology.dataSource.data = data;
  }

  public additem() {
    let item = new ServiceTerminologyAreaModel();
    item.terminologyTypeId = undefined;
    item.terminology = undefined;
    this.serviceTerminology.addItem(item);
  }

  get f() {
    return this.ServiceTerminologyAreaformGroup.controls;
  }
  onStatusChange(item) {
    this.item.checked = !item.checked;
  }
}

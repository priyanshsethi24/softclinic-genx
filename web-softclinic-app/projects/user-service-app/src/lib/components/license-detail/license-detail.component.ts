import { Component, Input, OnInit, ViewChild } from "@angular/core";
import {
  CommonMethod,
  ResourceTranslationService,
  TableComponent,
} from "pck-general-components";
import { ModulesModel } from "../../model/modules-model";
import { SharedService } from "../../service/shared.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "user-license-detail",
  templateUrl: "./license-detail.component.html",
  styleUrls: ["./license-detail.component.scss"],
})
export class LicenseDetailComponent implements OnInit {
  isApiInProgress: boolean = false;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "License-Detail-list";

  selectedCodeId: string = "";
  selectedNameId: string = "";
  Tenantid: string;
  edit: string = "";
  item = new ModulesModel();
  constructor(
    private sharedservice: SharedService,
    public translationService: ResourceTranslationService,
    public commonMethod: CommonMethod
  ) {}

  ngOnInit(): void {
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      () =>
        new Promise((resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();
          this.Tenantid = this.commonMethod.getTokenValue("TenantId");
          this.sharedservice
            .getsubscriptionModule(this.Tenantid)
            .then((response: any) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              resolve(response);
            })
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              reject(reason);
            });
        })
    );
  }
}

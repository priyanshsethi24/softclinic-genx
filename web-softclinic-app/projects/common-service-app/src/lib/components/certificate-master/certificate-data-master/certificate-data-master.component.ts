import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { ActivatedRoute, Router } from "@angular/router";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { CertificatemasterService } from "../../../services/certificatemaster-service";
import { CertificatemasterModel } from "../../../models/certificate-model";

@Component({
  selector: "cpoe-certificate-data-master",
  templateUrl: "./certificate-data-master.component.html",
  styleUrls: ["./certificate-data-master.component.css"],
})
export class CertificateDataMasterComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() tableListName: string = "Certificate-Data-Master-list";
  edit: string = "";
  delete: string = "";
  preview: string = "";
  datasource = new MatTableDataSource<CertificatemasterModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  patientId: string = "";
  TemplateId: string = "";
  templateId: string = "";
  questionTemplateData: CommonDropdownModel[];
  patientData: CommonDropdownModel[];
  isApiInProgress: boolean = false;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private certificatemasterservice: CertificatemasterService,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;

          this.certificatemasterservice
            .getCertificateTemplateMasters(filter, selectedId)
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

  create() {
    this.router.navigate(["generalmaster/certificatemaster/create"]);
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "visibility",
      title: (this.preview =
        this.translationService.translate("Common.Preview")),
      click: (row: any) => {
        this.redirectToPrint(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  deleteItem(id: any) {
    this.certificatemasterservice.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  redirectToEdit(row: any) {
    this.router.navigate(["generalmaster/certificatemaster/edit", row.id]);
  }

  redirectToPrint(row: any) {
    this.router.navigate(["generalmaster/certificatemaster/preview", row.id]);
  }
}

import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { ActivatedRoute, Router } from "@angular/router";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { RadiologyRequisitionTemplateMasterService } from "../../services/radiology-requisition-template-master-service";
import { radiologyTemplateMasterModel } from "../../models/radiology-template-master-model";

@Component({
  selector: "lab-radiology-template-master",
  templateUrl: "./radiology-template-master.component.html",
  styleUrls: ["./radiology-template-master.component.css"],
})
export class RadiologyTemplateMasterComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() tableListName: string = "Radiology-Template-Master-list";
  edit: string = "";
  delete: string = "";
  preview: string = "";
  datasource = new MatTableDataSource<radiologyTemplateMasterModel>([]);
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
    private radiologyTemplatemasterservice: RadiologyRequisitionTemplateMasterService,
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

          this.radiologyTemplatemasterservice
            .getRadiologyTemplateMasters(filter, selectedId)
            .then((response: any) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              const body = response?.body;
              if (Array.isArray(body)) {
                body.forEach((row: any) => {
                  row.sectionDisplayName =
                    row.sectionName ??
                    row.SectionName ??
                    row.sectionMasterName ??
                    row.name ??
                    row.sectionId;
                });
              }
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

  @HostListener("window:keydown", ["$event"])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      this.create();
    }
  }

  create() {
    this.router.navigate(["laboratory/radiologytemplatemaster/create"]);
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
    this.radiologyTemplatemasterservice.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  redirectToEdit(row: any) {
    this.router.navigate(["laboratory/radiologytemplatemaster/edit", row.id]);
  }

  redirectToPrint(row: any) {
    this.router.navigate([
      "laboratory/radiologytemplatemaster/preview",
      row.id,
    ]);
  }
}

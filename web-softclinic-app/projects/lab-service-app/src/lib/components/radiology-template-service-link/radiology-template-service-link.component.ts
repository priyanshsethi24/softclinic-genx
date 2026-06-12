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
import { RadiologyTemplateServiceLinkService } from "../../services/radiology-template-service-link-service";
import { radiologyTemplateServiceLinkModel } from "../../models/radiology-template-service-link-model";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "lab-radiology-template-service-link",
  templateUrl: "./radiology-template-service-link.component.html",
  styleUrls: ["./radiology-template-service-link.component.css"],
})
export class RadiologyTemplateServiceLinkComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() tableListName: string = "Radiology-Template-Service-Link-list";
  edit: string = "";
  delete: string = "";
  preview: string = "";
  datasource = new MatTableDataSource<radiologyTemplateServiceLinkModel>([]);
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
    private radiologyTemplatelinkservice: RadiologyTemplateServiceLinkService,
    public translationService: ResourceTranslationService,
    public sharedService: SharedService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise(async (resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }

          this.isApiInProgress = true;
          Swal.fire({
            title: "Loading...",
            allowOutsideClick: false,
            showCancelButton: false,
            showConfirmButton: false,
            willOpen: () => Swal.showLoading(),
          });

          try {
            const selectedId = this.selectedCodeId || this.selectedNameId;

            const response: any =
              await this.radiologyTemplatelinkservice.getRadiologyTemplateMastersLink(
                filter,
                selectedId
              );
            const data = response?.body || [];

            const serviceIds = [
              ...new Set(
                data.map((x: any) => x.serviceId).filter((id) => !!id)
              ),
            ];
            const templateIds = [
              ...new Set(data.map((x) => x.templateId).filter((id) => !!id)),
            ];

            if (serviceIds.length === 0) {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              return resolve(response); // nothing to resolve
            }
            const filterQuery = serviceIds
              .map((id) => `id eq ${id}`)
              .join(" or ");

            const serviceResponse: any =
              await this.sharedService.fetchOdataServices(
                filterQuery,
                "id,name"
              );
            const serviceMap: { [key: string]: string } = {};
            if (serviceResponse?.value) {
              serviceResponse.value.forEach((s: any) => {
                serviceMap[s.id] = s.name;
              });
            }

            const templateMap: { [key: string]: string } = {};
            if (templateIds.length > 0) {
              const templateFilter = templateIds
                .map((id) => `id eq ${id}`)
                .join(" or ");
              const templateResponse: any =
                await this.sharedService.fetchTemplatedataServices(
                  templateFilter,
                  "id,templateName"
                );
              if (templateResponse?.value) {
                templateResponse.value.forEach((t: any) => {
                  templateMap[t.id] = t.templateName;
                });
              }
            }

            // Step 5: Inject serviceName into each record
            data.forEach((item: any) => {
              item.serviceName = serviceMap[item.serviceId] || item.serviceId; // fallback
              item.templateName =
                templateMap[item.templateId] || item.templateId;
            });

            SwalLoaderUtility.hideLoader();
            this.isApiInProgress = false;
            resolve(response); // resolved enriched data
          } catch (err) {
            SwalLoaderUtility.hideLoader();
            this.isApiInProgress = false;
            reject(err);
          }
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
    this.router.navigate(["laboratory/radiologytemplateservicelink/create"]);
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
  ];

  deleteItem(id: any) {
    this.radiologyTemplatelinkservice.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  redirectToEdit(row: any) {
    this.router.navigate([
      "laboratory/radiologytemplateservicelink/edit",
      row.id,
    ]);
  }

  /*  redirectToPrint(row: any) {
     this.router.navigate(["laboratory/radiologytemplateservicelink/preview", row.id]);
   } */
}

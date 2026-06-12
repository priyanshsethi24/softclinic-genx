import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { MatTableDataSource } from "@angular/material/table";
import { SharedService } from "../../services/shared.service";
import { radiologyTemplateDoctorLinkModel } from "../../models/radiology-template-doctor-link-model";
import { RadiologyTemplateDoctorLinkService } from "../../services/radiology-template-doctor-link-service";

@Component({
  selector: "lab-radiology-doctor-link",
  templateUrl: "./radiology-doctor-link.component.html",
  styleUrls: ["./radiology-doctor-link.component.css"],
})
export class RadiologyDoctorLinkComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  edit: string = "";
  delete: string = "";
  preview: string = "";
  datasource = new MatTableDataSource<radiologyTemplateDoctorLinkModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  patientId: string = "";
  TemplateId: string = "";
  templateId: string = "";
  doctorList: any = [];
  questionTemplateData: CommonDropdownModel[];
  patientData: CommonDropdownModel[];
  isApiInProgress: boolean = false;
  @Input() tableListName: string = "Radiology-Doctor-Link-list";
  constructor(
    private router: Router,
    private radiologyTemplateDoctorlinkservice: RadiologyTemplateDoctorLinkService,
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
              await this.radiologyTemplateDoctorlinkservice.getRadiologyTemplateDoctorLink(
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
            const doctorIds = [
              ...new Set(data.map((x) => x.doctorId).filter((id) => !!id)),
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

            if (doctorIds.length > 0) {
              this.sharedService
                .fetchOdataDoctor("", "")
                .then((response: any) => {
                  this.doctorList = response.value;

                  // Wait until doctorList is populated
                  const doctorNameMap: { [key: string]: string } = {};
                  if (this.doctorList) {
                    this.doctorList.forEach((t: any) => {
                      doctorNameMap[t.id] = t.displayName;
                    });

                    // Then, map doctor names to the data
                    data.forEach((item: any) => {
                      item.doctorName =
                        doctorNameMap[item.doctorId] || item.doctorId;
                    });
                  }
                });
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
    this.router.navigate(["laboratory/radiologytemplatedoctorlink/create"]);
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
    this.radiologyTemplateDoctorlinkservice.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  redirectToEdit(row: any) {
    this.router.navigate([
      "laboratory/radiologytemplatedoctorlink/edit",
      row.id,
    ]);
  }
}

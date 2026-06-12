import {
  ChangeDetectorRef,
  Component,
  HostListener,
  Input,
  OnInit,
  ViewChild,
} from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import {
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { Observable } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { RadiologyTemplateDoctorLinkService } from "../../../services/radiology-template-doctor-link-service";
import { SharedService } from "../../../services/shared.service";
import {
  radiologyTemplateDoctorLinkModel,
  TemplateDetail,
} from "../../../models/radiology-template-doctor-link-model";
import { AngularEditorConfig } from "@kolkov/angular-editor";
import { Subject } from "@microsoft/signalr";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";

@Component({
  selector: "lab-radiology-template-doctor-link-detail",
  templateUrl: "./radiology-template-doctor-link-detail.component.html",
  styleUrls: ["./radiology-template-doctor-link-detail.component.css"],
})
export class RadiologyTemplateDoctorLinkDetailComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() tableListName: string = "Radiology-Template-Doctor-Link-Detail-list";
  formGroup = new FormGroup({
    serviceId: new FormControl("", Validators.required),
    templateId: new FormControl(
      { value: "", disabled: true },
      Validators.required
    ),
    doctorId: new FormControl({ value: "" }, Validators.required),
    isDefault: new FormControl(false),
    Status: new FormControl(null),
  });
  showModal: boolean;
  response: any;
  submitted = false;
  searching = false;
  searchFailed = false;
  servicesData: any;
  templateData: any = [];
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  isPreviewPage: boolean;
  preview: string = "";
  isApiInProgress: boolean = false;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  serviceIdNameMap: { [key: string]: string } = {};
  tableData: any = [];
  templateDetails: TemplateDetail = new TemplateDetail();
  serviceName: any;
  doctorServiceList: any = [];
  doctorList: any = [];
  existingServiceId: any = [];
  item: radiologyTemplateDoctorLinkModel =
    new radiologyTemplateDoctorLinkModel();
  config: AngularEditorConfig = {
    editable: false,
    spellcheck: true,
    height: "15rem",
    minHeight: "5rem",
    placeholder: "Enter text here...",
    translate: "no",
    toolbarHiddenButtons: [["insertImage", "insertVideo"]],
  };
  constructor(
    public router: Router,
    private route: ActivatedRoute,
    public sharedService: SharedService,
    private cdRef: ChangeDetectorRef,
    public translationService: ResourceTranslationService,
    private radiologyTemplateDoctorlinkservice: RadiologyTemplateDoctorLinkService,
    private formValidationService: FormValidationService
  ) {}

  ngOnInit(): void {
    this.isPreviewPage = this.route.snapshot.url.some(
      (segment) => segment.path === "preview"
    );
    this.getDoctorData();
    this.route.params.subscribe((params) => {
      const id = params["id"];
      if (id) {
        this.radiologyTemplateDoctorlinkservice
          .getRadiologyTemplateDoctorLinkData(id)
          .then(async (response) => {
            const templateIds = [
              ...new Set(
                response.templateDetails
                  .map((x) => x.templateId)
                  .filter((id) => !!id)
              ),
            ];
            const templateMap: { [key: string]: string } = {}; // This will map templateId to templateName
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

            this.tableData = response.templateDetails
              ? response.templateDetails.map((template: any) => {
                  return {
                    templateId: template.templateId,
                    templateName: templateMap[template.templateId] || "Unknown",
                    isDefault: template.isDefault,
                  };
                })
              : [];

            this.prepareDataSource();
            this.item = Object.assign(
              new radiologyTemplateDoctorLinkModel(),
              response
            );
            const serviceId = this.item.serviceId;
            if (serviceId) {
              try {
                const serviceResponse: any =
                  await this.sharedService.fetchOdataServices(
                    `id eq ${serviceId}`,
                    "id,name,displayName"
                  );
                if (
                  serviceResponse?.value &&
                  serviceResponse.value.length > 0
                ) {
                  this.item.serviceName = serviceResponse.value[0].name;
                  this.formGroup.controls["serviceId"].disable();
                  this.formGroup.controls["templateId"].enable();
                  this.formGroup.controls["isDefault"].enable();
                } else {
                  console.log("Service not found or response is empty");
                }
              } catch (error) {
                console.error("Error fetching service data:", error);
              }
            }
          });
      } else {
        this.item.status = "ACTIVE";
        this.prepareDataSource();
      }
    });
  }

  getServiceData(term): Promise<any> {
    return this.sharedService
      .fetchOdataServices(
        "contains(tolower((name)),tolower('" +
          term +
          "')) and serviceGroupId eq c26927b7-f3a9-4d09-a209-832ab842588f",
        ""
      )
      .then((response) => {
        this.servicesData = response;
        return response;
      });
  }

  getTemplateData(term): Promise<any> {
    return this.sharedService
      .fetchTemplatedataServices(
        "contains(tolower((templateName)),tolower('" + term + "'))",
        "id,name,displayName,templateName"
      )
      .then((response) => {
        this.templateData = response;
        return response;
      });
  }

  getDoctorData() {
    this.sharedService.geConsultingDoctorList().then((response: any) => {
      this.doctorList = response;
    });
  }

  loadServiceIdNameMap(): Promise<void> {
    return this.sharedService
      .fetchOdataServices("", "id,name")
      .then((response) => {
        if (response?.value?.length) {
          this.serviceIdNameMap = {};
          response.value.forEach((item: any) => {
            this.serviceIdNameMap[item.id] = item.name;
          });
        }
      });
  }

  formatter(value: any) {
    return value.name
      ? value.name
      : value.displayName
      ? value.displayName
      : value;
  }

  formatterTemplateData(value: any) {
    return value.name
      ? value.name
      : value.displayName
      ? value.displayName
      : value;
  }

  onServiceBlur() {
    if (!this.item.serviceId) {
      this.formGroup.controls["templateId"].disable();
      this.formGroup.controls["isDefault"].disable();
    }
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap((term) =>
        term === ""
          ? []
          : new Promise((resolve) => {
              this.getServiceData(term).then(() => {
                resolve(this.servicesData.value); // <-- used to show dropdown
              });
            })
      ),
      catchError(() => {
        this.searching = false;
        return [];
      })
    );

  searchTemplateData = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap((term) =>
        term === ""
          ? []
          : new Promise((resolve) => {
              this.getTemplateData(term).then(() => {
                resolve(this.templateData.value);
              });
            })
      ),
      catchError(() => {
        this.searching = false;
        return [];
      })
    );

  @HostListener('window:keydown', ['$event'])
  onKeyboardShortcut(event: KeyboardEvent) {
    if (event.ctrlKey && !event.shiftKey && !event.altKey && event.code === 'KeyS') {
      event.preventDefault();
      this.save(event);
    } else if (event.code === 'Escape' && !event.altKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onBackClick();
    }
  }

  onBackClick() {
    this.backToList();
  }

  backToList() {
    this.router.navigate(["laboratory/radiologytemplatedoctorlink"]);
  }

  onServiceSelect(event: any) {
    this.item.serviceId = event.item.id;
    this.serviceName = event.item.name || event.item.displayName;
    this.formGroup.controls["serviceId"].disable();
    this.formGroup.controls["templateId"].enable();
    this.formGroup.controls["isDefault"].enable();
  }

  onTemplateSelect(event: any) {
    this.templateDetails.templateId = event.item.id;
    this.templateDetails.templateName = event.item.name;
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onIsDefaultStatus(event: any) {
    if ((event.target as HTMLInputElement).checked) {
      this.templateDetails.isDefault = "Yes";
      const serviceWithDefault = this.tableData.find(
        (service: any) => service.isDefault === "Yes"
      );
      if (serviceWithDefault) {
        Swal.fire({
          title: "Warning!",
          text: "Another template is already marked as Default. Do you want to override it?",
          icon: "warning",
          showCancelButton: true,
          cancelButtonColor: "#3085d6",
          confirmButtonText: "Yes, override it",
          cancelButtonText: "Cancel",
        }).then((result) => {
          if (result.isConfirmed) {
            serviceWithDefault.isDefault = "No";
            this.templateDetails.isDefault = "Yes";
            this.tableComponent.refresh();
          } else {
            (event.target as HTMLInputElement).checked = false;
            this.templateDetails.isDefault = "No";
          }
        });
      } else {
        this.templateDetails.isDefault = "Yes";
        this.tableComponent.refresh();
      }
    } else {
      this.templateDetails.isDefault = "No";
      this.tableComponent.refresh();
    }
  }

  addData(event) {
    const existingService = this.tableData.find(
      (entry) => entry.templateId === this.templateDetails.templateId
    );
    if (existingService) {
      Swal.fire(
        "Template already added",
        "The template is already associated with this service.",
        "info"
      );
      this.formGroup.controls["templateId"].reset();
      this.formGroup.controls["isDefault"].reset(false);
    } else {
      // Ensure templateName is a string
      const templateName =
        this.templateDetails.templateName instanceof Object
          ? this.templateDetails.templateName.name
          : this.templateDetails.templateName;

      const newTemplate = {
        templateId: this.templateDetails.templateId,
        templateName: templateName, // Ensure this is a string
        isDefault: this.templateDetails.isDefault,
      };

      const existingServiceInTable = this.tableData.find(
        (service) => service.serviceId === this.item.serviceId
      );

      if (existingServiceInTable) {
        existingServiceInTable.templateDetails.push(newTemplate);
      } else {
        const newTemplate = {
          templateId: this.templateDetails.templateId,
          templateName: templateName, // Ensure this is a string
          isDefault: this.templateDetails.isDefault,
        };
        this.tableData.push(newTemplate);
      }
      this.tableComponent.refresh();
      this.formGroup.controls["templateId"].reset();
      this.formGroup.controls["isDefault"].reset(false);
    }
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve) => {
          resolve(this.tableData);
        })
    );
    this.tableComponent.refresh();
  }

  doctorNameChanged(event) {
    this.item.doctorId = event?.id;
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "visibility",
      title: (this.preview =
        this.translationService.translate("Common.Preview")),
      click: (row: any) => {
        this.redirectToPreview(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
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
      icon: "delete",
      title: "Common.Delete",
      click: (row: any) => {
        this.redirectToDelete(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return this.tableData.length > 1;
      },
    },
    /*  {
       icon: "info",
       title: this.preview = this.translationService.translate("DWB.SetAsDefault"),
       click: (row: any) => {
         this.setAsDefault(row);
       },
       checkActionEnabled: true,
       enabled: (row: any) => {
         return true;
       },
 
     }, */
  ];

  redirectToPreview(rowData) {
    this.showModal = true;
    this.radiologyTemplateDoctorlinkservice
      .getRadiologyTemplateMastersLinkData(rowData.templateId)
      .then((response) => {
        if (response) {
          this.response = response;
        }
      });
  }

  redirectToEdit(rowData) {
    this.templateDetails.templateId = rowData.templateId;
    this.templateDetails.templateName = rowData.templateName;

    this.templateDetails.isDefault = rowData.isDefault === "Yes" ? true : false;
    this.formGroup.patchValue({
      templateId: this.templateDetails.templateName,
      isDefault: this.templateDetails.isDefault,
    });
  }

  redirectToDelete(rowData) {
    const index = this.tableData.findIndex(
      (service) => service.templateId === rowData.templateId
    );
    if (index !== -1) {
      this.tableData.splice(index, 1);
    }
    this.tableComponent.refresh();
  }

  closeModal() {
    this.showModal = false;
  }

  async save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");

    try {
      if (!this.item.id) {
        const response: any = await this.sharedService.fetchOdataDoctorLinkData(
          "serviceId eq " + this.item.serviceId,
          "id,name,displayName,serviceId,doctorId"
        );

        this.doctorServiceList = response.value;

        const existingService = this.doctorServiceList.find(
          (entry) => entry.doctorId === this.item.doctorId
        );
        if (existingService) {
          Swal.fire({
            title: "Service already exists",
            text: "This service is already added. Please update it instead of adding a new one.",
            icon: "warning",
            showCancelButton: false,
            confirmButtonText: "OK",
          }).then((result) => {
            if (result.isConfirmed) {
              (button as HTMLElement).removeAttribute("disabled");
              this.onBackClick();
            }
          });
          (button as HTMLElement).removeAttribute("disabled");
          return;
        }
      }

      this.item.templateDetails = this.tableData;
      this.item.serviceName = this.serviceName;

      if (this.item.id) {
        await this.radiologyTemplateDoctorlinkservice.update(
          this.item.id,
          this.item
        );
        this.formValidationService.showSuccessToast(
          this.translationService.translate("showSuccessToast.updated")
        );
        this.formGroup.reset();
        this.backToList();
      } else {
        await this.radiologyTemplateDoctorlinkservice.create(this.item);
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        this.formGroup.reset();
        (button as HTMLElement).removeAttribute("disabled");
        this.onBackClick();
      }
    } catch (error) {
      console.error("Error saving the data:", error);
      Swal.fire({
        title: "Error",
        text: "There was an issue while saving the data. Please try again later.",
        icon: "error",
        confirmButtonText: "OK",
      });
    }
  }
}

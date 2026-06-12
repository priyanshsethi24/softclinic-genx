import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  OrderdetailModel,
  OrdermasterModel,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { DefaultTemplateModel } from "../../../models/Default-tamplate-model";
import { displayGridData } from "../../../models/ordermaster-model";
import { PatientorderService } from "../../../services/patientorder-service";
import { SharedService } from "../../../services/shared.service";
import { MedicineOrderTemplateComponent } from "../medicine-order-template/medicine-order-template.component";
import { Observable } from "rxjs";
import { debounceTime, distinctUntilChanged, switchMap, tap } from "rxjs/operators";

@Component({
  selector: "cpoe-order-template",
  templateUrl: "./order-template.component.html",
  styleUrls: ["./order-template.component.scss"],
})
export class OrderTemplateComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() tableListName: string = "Order-Template-list";
  @ViewChild("listTableMedicineOrderTemplate", { static: true })
  public medicineOrderTemplateComponent: MedicineOrderTemplateComponent;

  patientOrderDetailsData: OrdermasterModel;

  @Input() item: OrdermasterModel;
  @Input() isPopup: boolean = false;
  @Input() inputModuleName: string;

  @Output() onCancelPopupClick = new EventEmitter<any>();
  @Output() onEditRow = new EventEmitter<any>();
  @Input() items: DefaultTemplateModel;

  Orderchildlist: displayGridData[] = [];
  labOrderchildlist: OrdermasterModel[] = [];
  childOrderchildlist: OrdermasterModel[] = [];
  ConsumablemoduleList: CommonDropdownModel[] = [];
  drugmoduleList: CommonDropdownModel[] = [];
  labmoduleList: CommonDropdownModel[] = [];
  orderdetailsJSON: any;

  openContant: NgbModalRef;
  maxTableHeight: string = "";
  stringJsonData: string;

  orderdetailsForAdviseTemplate: displayGridData[] = [];
  orderdetailsForMedicationTemplate: displayGridData[] = [];

  medicationCount = 0;
  labCount = 0;
  consumableCount = 0;
  radiologyCount = 0;
  otherServiceCount = 0;

  labordermodel: any;
  medicationordermodel: any;
  consumableOrdermodel: any;
  isDeleted: boolean = false;

  formGroup = new FormGroup({
    Name: new FormControl("", Validators.required),
  });
  otherServicesList: any;
  consumableList: any;
  otherServiceModel: any;
  selectedNameId: any;
  selectedCodeId: any;
  moduleIds: any;
  drugFormmoduleList: any;
  searchText: any;
  selectedMedicineItem: any;
  showSearchInput: boolean = false;
  filterData: CommonDropdownModel[] = [];
  searching = false;
  searchFailed = false;
  frequencyData: any[] = [];
  durationData: any[] = [];
  routeOfAdministrationData: any[] = [];

  constructor(
    public common: CommonMethod,
    private sharedservice: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private patientorderService: PatientorderService
  ) {}

  ngOnInit() {
    if (!this.items) {
      this.items = new DefaultTemplateModel();
      this.items.status = "ACTIVE";
      this.items.code = "Auto generated";
    }
    if (this.inputModuleName === "cpoe") {
      this.maxTableHeight = "320px";
    } else {
      this.maxTableHeight = "170px";
    }

    this.loadMasterData();

    this.formGroup.get("Name").setValidators([Validators.required]);
    var id = this.items.id;
    if (id) {
      this.sharedservice.getDefaultTemplate(id).then((response) => {
        this.items = response;
      });
      if (this.isDeleted == false) {
        this.prepareDataEditTemplate();
      }
    } else {
      this.items = new DefaultTemplateModel();
      this.items.status = "ACTIVE";
      this.orderdetailsForMedicationTemplate = [];
      this.bindTableData();
    }
  }

  loadMasterData() {
    this.sharedservice.fetchOdatafrequencymasters("", "").then((response: any) => {
      this.frequencyData = response.value.map(item => ({
        ...item,
        frequencySynonymName: item.displayName,
        value: this.getFrequencyValue(item.displayName)
      }));
    });
    this.sharedservice.fetchOdataDurationMasters("", "").then((response: any) => {
      this.durationData = response.value.map(item => ({
        ...item,
        days: this.getDurationDays(item.displayName)
      }));
    });
    this.sharedservice.getRouteOfAdministratorList("", "").then((response: any) => {
      this.routeOfAdministrationData = response.value;
    });
  }

  getFrequencyValue(displayName: string): number {
    if (displayName.includes('-')) {
      return displayName.split('-').map(Number).reduce((a, b) => a + b, 0);
    }
    const match = displayName.match(/\d+/);
    return match ? parseInt(match[0]) : 1;
  }

  getDurationDays(displayName: string): number {
    const match = displayName.match(/\d+/);
    if (!match) return 1;
    const num = parseInt(match[0]);
    if (displayName.toLowerCase().includes('week')) return num * 7;
    if (displayName.toLowerCase().includes('month')) return num * 30;
    if (displayName.toLowerCase().includes('year')) return num * 365;
    return num;
  }

  onAddClick() {
    this.showSearchInput = !this.showSearchInput;
  }

  formatter(value: any) {
    if (value.name) return value.name;
    return value;
  }

  filtersearch = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.filterData = [];
        this.searching = true;
      }),
      switchMap((term) =>
        term === "" || term.toString().length < 3
          ? []
          : this.bindMasterData(term).then(() => {
              this.searching = false;
              this.searchFailed = this.filterData.length === 0;
              return this.filterData;
            })
      )
    );

  private bindMasterData(param): Promise<void> {
    return new Promise((resolve) => {
      this.filterData = [];
      if (this.inputModuleName.toLowerCase() === "medication order") {
        this.sharedservice.getDrugList(
          "contains(tolower((name)),tolower('" + param + "'))",
          "id,code,name"
        ).then((response: any) => {
          this.filterData = response.value;
          resolve();
        });
      } else if (this.inputModuleName.toLowerCase() === "other order") {
        this.sharedservice.getInvestigationList(
          "contains(tolower((name)),tolower('" + param + "'))",
          "id,Code,name"
        ).then((response: any) => {
          this.filterData = response.value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  onSearchSelection(event) {
    if (!event || !event.item) {
      return;
    }
    this.selectedMedicineItem = event.item;
    this.searchText = event.item.name;
    event.preventDefault();
  }
  private prepareDataEditTemplate() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.orderdetailsForMedicationTemplate;
          var id = this.items.id;
          if (this.isDeleted == false) {
            this.sharedservice
              .getDefaultTemplate(id)
              .then((response: any) => {
                if (response) {
                  var templateDatadisplay = JSON.parse(response.templateData);
                  var moduleId = templateDatadisplay.orderdetails
                    ? templateDatadisplay.orderdetails.map((k) => k.moduleId)
                    : "00000000-0000-0000-0000-000000000000";
                  templateDatadisplay.orderdetails;
                  this.orderdetailsForMedicationTemplate =
                    templateDatadisplay.orderdetails;
                  this.orderdetailsForMedicationTemplate.forEach((element) => {
                    if (
                      element.moduleName == "IV Fluids" ||
                      element.moduleName == "Drugs"
                    ) {
                      var data = JSON.parse(element.otherDetail);
                      element.detail = data.freeTextSig;
                      this.bindMedicationTemplateData(moduleId).then((res) => {
                        const drugdatadisplay = this.drugFormmoduleList.find(
                          (x) => x.id === element.moduleId
                        );
                        if (drugdatadisplay) {
                          element.moduleName = drugdatadisplay.displayName;
                        } else {
                          element.moduleName = "";
                        }
                      });
                      resolve(this.orderdetailsForMedicationTemplate);
                    } else if (element.moduleName == "laboratory") {
                      var data = JSON.parse(element.otherDetail);
                      element.detail = data.serviceOrderDetails;
                      this.bindMedicationTemplateData(moduleId).then((res) => {
                        const drugdatadisplay = this.labmoduleList.find(
                          (x) => x.id === element.moduleId
                        );
                        if (drugdatadisplay) {
                          element.moduleName = drugdatadisplay.displayName;
                        } else {
                          element.moduleName = "";
                        }
                      });
                      resolve(this.orderdetailsForMedicationTemplate);
                    }
                  });
                }
              })
              .catch((reason) => {
                reject(reason);
              });
          } else {
            resolve(this.orderdetailsForMedicationTemplate);
            this.isDeleted = false;
          }
        })
    );
  }

  savetemplate() {
    this.formGroup.markAllAsTouched();
    if (this.formGroup.invalid) {
      return;
    }
    
    this.items.status = "ACTIVE";
    if (!this.items.code) {
      this.items.code = "Auto generated";
    }
    this.items.moduleName = this.inputModuleName;
    let itemData = this.item;

    if (this.inputModuleName == "other order") {
      if (itemData) {
        if (itemData.orderdetails) {
          itemData.orderdetails = itemData.orderdetails.filter(
            (x) => x.moduleName != "Drugs" && x.moduleName != "IV Fluids"
          );
          this.items.templateData = JSON.stringify(itemData);
        }
      } else {
        this.items.templateName = this.items.templateName;
        this.items.templateData = JSON.parse(this.items.templateData);
        this.items.templateData = JSON.stringify(this.items.templateData);
      }
    } else if (this.inputModuleName == "medication order") {
      if (this.items.templateData) {
        this.items.templateName = this.items.templateName;
        this.items.templateData = JSON.parse(this.items.templateData);
        this.items.templateData = JSON.stringify(this.items.templateData);
      } else {
        this.items.templateData = JSON.stringify(itemData);
      }
    } else {
      this.items.templateData = JSON.stringify(itemData);
    }
    
    if (this.items.id) {
      this.sharedservice.updateSaveTemplate(this.items).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.popupclose();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.sharedservice.saveTemplate(this.items).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.popupclose();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  popupclose() {
    this.sharedservice.templateOrderClose.next(this.items);
    this.onCancelPopupClick.emit();
  }

  onBackClick() {
    this.backToList();
  }
  backToList() {
    this.openContant.close();
  }

  onTextValueChange(field) {
    this.items[field.text] = field.value;
  }

  public actionColumns: TableActionColumn[] = [
    //// {
    ////   icon: "edit",
    ////   ////title: "Edit",
    ////   title: "Common.Edit",
    ////   click: (row: any) => {
    ////     this.redirectToEdit(row);

    ////   },
    ////   checkActionEnabled: true,
    ////   enabled: (row: any) => {
    ////     return true;
    ////   },
    //// },
    {
      icon: "delete",
      title: "Remove",
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.orderStatus == "Signed") {
          return false;
        } else {
          return true;
        }
      },
    },
    // {
    //   icon: "favorite",
    //   title: "Favourite Item",
    //   click: (row: any) => {
    //     this.saveFavItem(row);
    //   },
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
  ];

  deleteItem(row: displayGridData) {
    var deleteText = this.translationService.translate(
      "Common.YouWantToDelete"
    );

    Swal.fire({
      title: "Warning",
      text: deleteText,
      icon: "question",
      cancelButtonText: "<label>Cancel</label>",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ok",
    }).then((result) => {
      if (result.value) {
        console.log(this.orderdetailsForMedicationTemplate);
        if (this.Orderchildlist.length > 0) {
          var index = this.Orderchildlist.indexOf(row);
          this.Orderchildlist.splice(index, 1);
          this.isDeleted = true;
          this.tableComponent.refresh();
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Swal.deleteresultMsg")
          );
        } else {
          var index = this.orderdetailsForMedicationTemplate.indexOf(row);
          this.orderdetailsForMedicationTemplate.splice(index, 1);
          this.isDeleted = true;
          console.log(this.items.templateData);
          console.log(this.orderdetailsForMedicationTemplate);
          this.items.templateData = JSON.parse(this.items.templateData);
          this.items.templateData.orderdetails.forEach((ele1) => {
            this.orderdetailsForMedicationTemplate.forEach((ele2) => {
              ele2.moduleName = ele1.moduleName;
            });
          });
          this.items.templateData.orderdetails =
            this.orderdetailsForMedicationTemplate;
          this.items.templateData = JSON.stringify(this.items.templateData);
          this.tableComponent.refresh();
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Swal.deleteresultMsg")
          );
        }
      }
    });
  }

  redirectToEdit(row) {
    this.onEditRow.emit(row);
  }

  private prepareDataSource() {
    this.labOrderchildlist = [];
    this.childOrderchildlist = [];
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (
            this.item.appointmentId &&
            this.item.patientId &&
            this.isDeleted == false
          ) {
            this.patientorderService
              .getOrderByPatientIdVisitNumber(
                this.item.patientId,
                this.item.appointmentId,
                "Pending"
              )
              .then((response: any) => {
                if (response) var orderDetails;
                if (this.inputModuleName.toLowerCase() == "medication order") {
                  orderDetails = response.orderdetails.filter(
                    (x) =>
                      x.moduleName == "Drugs" || x.moduleName == "IV Fluids"
                  );
                } else if (
                  this.inputModuleName.toLowerCase() == "other order"
                ) {
                  orderDetails = response.orderdetails.filter(
                    (z) =>
                      z.moduleName != "Drugs" && z.moduleName != "IV Fluids"
                  );
                } else {
                  orderDetails = response.orderdetails;
                }
                var moduleIds = orderDetails
                  ? orderDetails.map((k) => k.moduleId)
                  : "00000000-0000-0000-0000-000000000000";
                if (moduleIds.length == 0) {
                  moduleIds = "00000000-0000-0000-0000-000000000000";
                }

                this.bindMedicationData(moduleIds).then(() => {
                  orderDetails.forEach((childelement: OrderdetailModel) => {
                    const element = response;

                    let orderdetail = new OrderdetailModel();
                    orderdetail.id = childelement.id;
                    orderdetail.orderId = childelement.orderId;
                    orderdetail.moduleName = childelement.moduleName;
                    orderdetail.moduleId = childelement.moduleId;
                    orderdetail.otherDetail = childelement.otherDetail;
                    orderdetail.taperingDose = childelement.taperingDose;

                    if (childelement.moduleName == "laboratory") {
                      this.labordermodel = JSON.parse(childelement.otherDetail);
                      element.detail = this.labordermodel.serviceOrderDetails;
                      const labName = this.labmoduleList.find(
                        (x) => x.id === childelement.moduleId
                      );
                      if (labName) {
                        element.moduleName = labName.name;
                      }
                      this.labCount++;
                      let objdisplay = new displayGridData();
                      objdisplay.id = childelement.id;
                      objdisplay.mainmoduleName = childelement.moduleName;
                      objdisplay.otherDetail = childelement.otherDetail;
                      objdisplay.taperingDose = childelement.taperingDose;
                      objdisplay.detail = element.detail;
                      objdisplay.moduleName = element.moduleName;
                      objdisplay.orderStatus = element.orderStatus;
                      objdisplay.moduleId = childelement.moduleId;
                      objdisplay.doctorId = element.doctorId;
                      if (
                        this.Orderchildlist &&
                        this.Orderchildlist.length > 0
                      ) {
                        if (objdisplay.moduleName) {
                          const found = this.Orderchildlist.find(
                            (x) => x.moduleName == objdisplay.moduleName
                          );
                          if (!found) {
                            this.Orderchildlist.push(objdisplay);
                          }
                        }
                      } else {
                        this.Orderchildlist.push(objdisplay);
                      }
                      // this.Orderchildlist.push(objdisplay);
                    } else if (
                      childelement.moduleName == "Drugs" ||
                      childelement.moduleName == "IV Fluids"
                    ) {
                      this.medicationordermodel = JSON.parse(
                        childelement.otherDetail
                      );
                      element.detail = this.medicationordermodel.freeTextSig;
                      var moduleId = childelement.moduleId
                        ? childelement.moduleId
                        : undefined;
                      const drugName = this.drugmoduleList.find(
                        (x) => x.id === childelement.moduleId
                      );
                      if (drugName) {
                        element.moduleName = drugName.name;
                      }
                      // });
                      let objdisplay = new displayGridData();
                      objdisplay.id = childelement.id;
                      objdisplay.detail = element.detail;
                      objdisplay.mainmoduleName = childelement.moduleName;
                      objdisplay.moduleName = element.moduleName;
                      objdisplay.orderStatus = element.orderStatus;
                      objdisplay.otherDetail = childelement.otherDetail;
                      objdisplay.taperingDose = childelement.taperingDose;
                      objdisplay.moduleId = childelement.moduleId;
                      objdisplay.doctorId = element.doctorId;
                      if (
                        this.Orderchildlist &&
                        this.Orderchildlist.length > 0
                      ) {
                        if (objdisplay.detail) {
                          const found = this.Orderchildlist.find(
                            (x) => x.detail == objdisplay.detail
                          );
                          if (!found) {
                            this.Orderchildlist.push(objdisplay);
                          }
                        }
                      } else {
                        this.Orderchildlist.push(objdisplay);
                      }
                      // this.Orderchildlist.push(objdisplay);
                      this.medicationCount++;
                    } else if (childelement.moduleName == "Consumable") {
                      this.consumableOrdermodel = JSON.parse(
                        childelement.otherDetail
                      );
                      element.detail = null;
                      const consumableName = this.consumableList.find(
                        (x) => x.id === childelement.moduleId
                      );
                      if (consumableName) {
                        element.moduleName = consumableName.name;
                      }
                      this.consumableCount++;
                      let objdisplay = new displayGridData();
                      objdisplay.id = childelement.id;
                      objdisplay.mainmoduleName = childelement.moduleName;
                      objdisplay.otherDetail = childelement.otherDetail;
                      objdisplay.taperingDose = childelement.taperingDose;
                      objdisplay.detail = element.detail;
                      objdisplay.moduleName = element.moduleName;
                      objdisplay.orderStatus = element.orderStatus;
                      objdisplay.moduleId = childelement.moduleId;
                      objdisplay.doctorId = element.doctorId;
                      if (
                        this.Orderchildlist &&
                        this.Orderchildlist.length > 0
                      ) {
                        if (objdisplay.moduleName) {
                          const found = this.Orderchildlist.find(
                            (x) => x.moduleName == objdisplay.moduleName
                          );
                          if (!found) {
                            this.Orderchildlist.push(objdisplay);
                          }
                        }
                      } else {
                        this.Orderchildlist.push(objdisplay);
                      }
                      // this.Orderchildlist.push(objdisplay);
                    } else if (childelement.moduleName == "otherServices") {
                      this.otherServiceModel = JSON.parse(
                        childelement.otherDetail
                      );
                      element.detail =
                        this.otherServiceModel.serviceOrderDetails;
                      const labName = this.otherServicesList.find(
                        (x) => x.id === childelement.moduleId
                      );
                      if (labName) {
                        element.moduleName = labName.name;
                      }
                      this.otherServiceCount++;
                      let objdisplay = new displayGridData();
                      objdisplay.id = childelement.id;
                      objdisplay.mainmoduleName = childelement.moduleName;
                      objdisplay.otherDetail = childelement.otherDetail;
                      objdisplay.taperingDose = childelement.taperingDose;
                      objdisplay.detail = element.detail;
                      objdisplay.moduleName = element.moduleName;
                      objdisplay.orderStatus = element.orderStatus;
                      objdisplay.moduleId = childelement.moduleId;
                      objdisplay.doctorId = element.doctorId;
                      if (
                        this.Orderchildlist &&
                        this.Orderchildlist.length > 0
                      ) {
                        if (objdisplay.moduleName) {
                          const found = this.Orderchildlist.find(
                            (x) => x.moduleName == objdisplay.moduleName
                          );
                          if (!found) {
                            this.Orderchildlist.push(objdisplay);
                          }
                        }
                      } else {
                        this.Orderchildlist.push(objdisplay);
                      }
                      // this.Orderchildlist.push(objdisplay);
                    }
                  });
                  resolve(this.Orderchildlist);
                });
              })
              .catch((reason) => {
                reject(reason);
              });
          } else {
            resolve(this.Orderchildlist);
            this.isDeleted = false;
          }
        })
    );
  }

  bindMedicationData(moduleIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getDrugList(
          "id in(" + moduleIds + ")",
          "id,name,displayName"
        ),
        this.sharedservice.getInvestigationList(
          "id in( " + moduleIds + ")",
          ""
        ),
        this.sharedservice.getServicelist(
          "id in(" + moduleIds + ")",
          "id,Code,name,displayName,serviceGroupId",
          false
        ),
        this.sharedservice.getConsumableFilterList(
          "(id in(" +
            moduleIds +
            ") and itemtype eq 'MEDICALCONSUMABLES' or itemtype eq 'SURGICALCONSUMABLES')",
          ""
        ),
      ]).then(function (response: any) {
        current.drugmoduleList = response[0].value;
        current.labmoduleList = response[1].value;
        current.otherServicesList = response[2].value;
        current.consumableList = response[3].value;
        resolve();
      });
    });
  }

  bindMedicationTemplateData(moduleId): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getDrugList(
          "id in(" + moduleId + ")",
          "id,name,displayName"
        ),
        this.sharedservice.getInvestigationList("id in( " + moduleId + ")", ""),
      ]).then(function (response: any) {
        current.drugFormmoduleList = response[0].value;
        current.labmoduleList = response[1].value;
        resolve();
      });
    });
  }

  bindTableData() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve) => {
          console.log('bindTableData resolving with:', this.orderdetailsForMedicationTemplate);
          resolve(this.orderdetailsForMedicationTemplate);
        })
    );
  }

  @ViewChild('configureModal') configureModal: TemplateRef<any>;
  configureModalRef: NgbModalRef;
  selectedMedicineForConfig: any;
  OrderModuleId: string;
  OrdermoduleName: string;

  onConfigureClick() {
    if (!this.selectedMedicineItem) {
      this.formValidationService.showFailerToast("Please select a medicine from the dropdown");
      return;
    }

    const exists = this.orderdetailsForMedicationTemplate.find(x => x.moduleId === this.selectedMedicineItem.id);
    if (exists) {
      this.formValidationService.showFailerToast("Item already added to template");
      this.searchText = "";
      this.selectedMedicineItem = null;
      return;
    }

    this.selectedMedicineForConfig = {
      displayMedication: this.selectedMedicineItem.name,
      freeTextSig: "2 ML   After Every Meal for",
      freeText: false,
      priority: "ROUTINE",
      durationDays: 1,
      totalQuantity: 2,
      intakeUnit: 2,
      startDateAndTime: new Date(),
      MedicationName: this.selectedMedicineItem.name,
      strengthWithuom: " 1",
      dosage: "ml",
      drugForm: "0016f0e9-1b70-4550-be4b-582e44361358",
      amount: 0,
      unitPrice: 0,
      isGeneral: false
    };

    this.OrderModuleId = this.selectedMedicineItem.id;
    this.OrdermoduleName = "Drugs";

    this.configureModalRef = this.common.OpenNgbModal(this.configureModal, false, true, null, "lg", "");
  }

  onConfigureSave(orderDetail: OrderdetailModel) {
    let detailData = JSON.parse(orderDetail.otherDetail);
    
    let displayItem: any = {
      moduleId: orderDetail.moduleId,
      moduleName: detailData.MedicationName,
      mainmoduleName: orderDetail.moduleName,
      otherDetail: orderDetail.otherDetail,
      detail: detailData.freeTextSig,
      orderStatus: "ACTIVE"
    };

    this.orderdetailsForMedicationTemplate.push(displayItem);

    if (!this.item) {
      this.item = new OrdermasterModel();
    }
    if (!this.item.orderdetails) {
      this.item.orderdetails = [];
    }
    this.item.orderdetails.push(orderDetail);

    if (this.items.id && this.items.templateData) {
      let templateData = JSON.parse(this.items.templateData);
      if (!templateData.orderdetails) {
        templateData.orderdetails = [];
      }
      templateData.orderdetails.push(orderDetail);
      this.items.templateData = JSON.stringify(templateData);
    }

    this.bindTableData();
    this.tableComponent.totalCount = this.orderdetailsForMedicationTemplate.length;
    this.tableComponent.refresh();

    this.formValidationService.showSuccessToast("Record added successfully");

    this.configureModalRef.close();
    this.searchText = "";
    this.selectedMedicineItem = null;
  }

  onConfigureCancel() {
    this.configureModalRef.close();
  }
}

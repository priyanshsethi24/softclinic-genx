import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  ViewChild,
} from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  Filter,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import {
  TaxConfigurationDetailExceptionModel,
  TaxConfigure,
} from "../../../models/tax-configuration-detail-exception-model";
import { TaxConfigurationService } from "../../../services/tax-configuration-service";
import { TaxService } from "../../../services/tax-service";
import { MatTableDataSource } from "@angular/material/table";
import { TaxConfigurationModel } from "../../../models/tax-configuration-model";
import { TaxConfigurationDetaiModel } from "../../../models/tax-configuration-detail-model";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { TaxModel } from "../../../models/Tax-model";
import { SharedService } from "../../../services/shared.service";
import { BillingService } from "../../../services/billing-service";
import { filter } from "rxjs/operators";

@Component({
  selector: "acc-exception-tax-configuration",
  templateUrl: "./exception-tax-configuration.component.html",
  styleUrls: ["./exception-tax-configuration.component.scss"],
})
export class ExceptionTaxConfigurationComponent implements OnInit {
  @Input() tableListName: string = "Exception-Tax-Configuration-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<TaxConfigurationDetailExceptionModel>([]);
  @Input() public Id: string;
  @Input()
  public taxConfigurationDetailExceptions: TaxConfigurationDetailExceptionModel[] =
    new Array<TaxConfigurationDetailExceptionModel>();
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  // item:TaxConfigurationDetailExceptionModel = new Array<TaxConfigurationDetailExceptionModel>();
  itemException: TaxConfigurationDetailExceptionModel =
    new TaxConfigurationDetailExceptionModel();
  IsEditMode: boolean;
  edititemIndex: number = 0;
  onNewRowAdd = new EventEmitter<any>();
  formGroup = new FormGroup({
    ExceptionConfLeval: new FormControl(null),
    ExceptionItem: new FormControl(null),
  });
  submitted = false;
  module: string = "TAX_CONFIGURATION";
  TaxData: TaxModel[] = [];
  TaxData1: any = [];
  exceptionItemData: any = [];
  exceptionConfigurationLevelData: any = [];
  taxConfigurationDetailException: TaxConfigurationDetailExceptionModel[] =
    new Array<TaxConfigurationDetailExceptionModel>();
  noresponse: any;
  serviceData: any;
  servicegroupData: any;
  itemExceptionAllData: any;
  exceptionItemAllData: CommonDropdownModel[] = [];

  constructor(
    private modalService: NgbModal,
    private taxConfigurationService: TaxConfigurationService,
    private taxService: TaxService,
    private router: Router,
    private route: ActivatedRoute,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private billingService: BillingService
  ) {}
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.exceptionItemAllData = [];
    this.taxService.fetch_Enum("ExceptionList").then((response: any) => {
      this.exceptionConfigurationLevelData = response;
    });
    // this.sharedService.getserviceslist("", "").then((response: any) => {
    //     this.exceptionItemAllData.push(response.value);
    // });
    // this.sharedService.getspecialitylist("", "").then((response: any) => {
    //     this.exceptionItemAllData.push(response.value);
    // });
    // this.sharedService.getitemlist("", "").then((response: any) => {
    //     this.exceptionItemAllData.push(response.value);
    // });

    //     this.tableComponent.bind(() =>
    //     new Promise((resolve, reject) => {
    //       resolve(this.noresponse);
    //     })
    //   );
    this.prepareDataSource();
    this.taxService.getalllist().then((response: any) => {
      response.forEach((element) => {
        if (element.parentId === this.Id || element.id === this.Id) {
          this.TaxData.push(element);
        }
      });
      let parentIndex = this.TaxData.findIndex((x) => x.id === this.Id);
      this.TaxData.splice(0, 0, this.TaxData.splice(parentIndex, 1)[0]);

      this.itemException.taxConfigure = new Array<TaxConfigure>();
      this.TaxData.forEach((element1) => {
        const model = new TaxConfigure();
        model.taxComponentStandardTaxValue = "0";
        model.taxComponentStandardTax = element1.id;
        model.taxComponentStandardTaxName = element1.name;
        this.itemException.taxConfigure.push(model);
      });
    });

    // if (this.taxConfigurationDetailExceptions.find(x => x.iseditmode == true)) {
    //     //this.itemException = this.item.find(x => x.iseditmode == true);
    //     this.IsEditMode = true;
    //     this.edititemIndex = this.taxConfigurationDetailExceptions.findIndex(x => x.iseditmode == true);
    // }
  }

  public onExceptionItemSelectedChange(event) {
    this.itemException.exceptionItem = event;
  }
  public onExceptionConfLevalSelectedChange(event) {
    var name = event;
    this.itemException.exceptionConfigurationLevel = event;
    if (name) {
      // if(name === undefined) {
      //     return;
      // }
      if (name === "Speciality") {
        this.sharedService.getspecialitylist("", "").then((response: any) => {
          this.exceptionItemData = response.value;
        });
      } else if (name === "ServiceGroup") {
        this.sharedService
          .getserviceslist("type eq 'servicegroup'", "")
          .then((response: any) => {
            this.exceptionItemData = response.value;
          });
      } else if (name === "Service") {
        this.sharedService
          .getserviceslist("type eq 'service'", "")
          .then((response: any) => {
            this.exceptionItemData = response.value;
          });
      } else if (name === "Item Group") {
        this.sharedService.getitemlist("", "").then((response: any) => {
          this.exceptionItemData = response.value;
        });
      } else {
        this.sharedService.getitemlist("", "").then((response: any) => {
          this.exceptionItemData = response.value;
        });
      }
    }
  }
  public prepareDataSource() {
    this.tableComponent.bind(
      () =>
        new Promise((resolve, reject) => {
          this.BindMasterData()
            .then(() => {
              if (this.taxConfigurationDetailExceptions.length > 0) {
                this.taxConfigurationDetailExceptions.forEach(
                  (element: TaxConfigurationDetailExceptionModel) => {
                    var taxCompoentValue = "";
                    if (element.taxConfigure) {
                      element.taxConfigure.forEach((taxelement) => {
                        taxCompoentValue =
                          taxCompoentValue +
                          taxelement.taxComponentStandardTaxName +
                          ": " +
                          taxelement.taxComponentStandardTaxValue +
                          "% ";
                      });
                      element.taxComponentStandardTaxValue =
                        taxCompoentValue.substring(
                          0,
                          taxCompoentValue.length - 1
                        );
                    }

                    var mergedexceptionItemAllData = [].concat.apply(
                      [],
                      this.exceptionItemAllData
                    );
                    const exceptionItem = mergedexceptionItemAllData.find(
                      (x) => x.id === element.exceptionItem
                    );

                    if (exceptionItem) {
                      element.exceptionItemDisplay = exceptionItem.name;
                      element.exceptionItem = exceptionItem.id;
                    }

                    const exceptionConfigurationLevel =
                      this.exceptionConfigurationLevelData.find(
                        (x) => x.id === element.exceptionConfigurationLevel
                      );

                    if (exceptionConfigurationLevel) {
                      element.exceptionConfigurationLevel =
                        exceptionConfigurationLevel.id;
                    }
                  }
                );
              }
              if (
                this.taxConfigurationDetailExceptions &&
                this.taxConfigurationDetailExceptions.length > 0
              ) {
                resolve(this.taxConfigurationDetailExceptions);
              } else {
                resolve(this.noresponse);
              }
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.exceptionItemAllData ||
        (current.exceptionItemAllData.length == 0 &&
          !current.exceptionConfigurationLevelData) ||
        current.exceptionConfigurationLevelData.length == 0
      ) {
        Promise.all<any>([
          this.billingService.fetch_Enum("ExceptionList"),
          this.sharedService.getserviceslist("", ""),
          this.sharedService.getspecialitylist("", ""),
          this.sharedService.getitemlist("", ""),
        ]).then(function (response: any) {
          current.exceptionConfigurationLevelData = response[0];
          current.exceptionItemAllData.push(response[1].value);
          current.exceptionItemAllData.push(response[2].value);
          current.exceptionItemAllData.push(response[3].value);

          // current.exceptionItemData = response;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Common.Edit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.itemException = row;
        this.IsEditMode = true;
        this.onExceptionConfLevalSelectedChange(
          row.exceptionConfigurationLevel
        );
        const myArr = row.taxComponentStandardTaxValue.split("%");
        var valuearray = [];
        myArr.forEach((element) => {
          valuearray.push(element.split(": ")[1]);
        });
        this.itemException.taxConfigure = new Array<TaxConfigure>();
        this.TaxData.forEach((element1) => {
          const model = new TaxConfigure();
          model.taxComponentStandardTaxValue = "0";
          model.taxComponentStandardTax = element1.id;
          model.taxComponentStandardTaxName = element1.name;
          this.itemException.taxConfigure.push(model);
        });
        for (var i = 0; i < this.itemException.taxConfigure.length; i++) {
          this.itemException.taxConfigure[i].taxComponentStandardTaxValue =
            valuearray[i];
        }
        // this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    // {
    //     icon: "delete",
    //     // title: "Delete",
    //     title: this.delete = this.translationService.translate("Common.Delete"),
    //     click: (row: any) => {
    //         // this.deleteItem(row.id);
    //     },
    //     checkActionEnabled: true,
    //     enabled: (row: any) => {
    //         if(row.status == "InActive") {
    //             return false;
    //         }
    //         else {
    //             return true;
    //         }
    //     },
    // },
    // {
    //     icon: "print", title: "Print",
    //     checkActionEnabled: false,
    //     enabled: (row: any) => {
    //         if(row.status == "InActive") {
    //             return false;
    //         }
    //         else {
    //             return true;
    //         }
    //     },
    // },
  ];
  onBackClick() {}
  additemcontact() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }
    if (this.IsEditMode) {
      var editindex;
      var editData = this.taxConfigurationDetailExceptions.find(
        (x) =>
          x.exceptionConfigurationLevel ==
            this.itemException.exceptionConfigurationLevel &&
          x.exceptionItem == this.itemException.exceptionItem
      );
      this.taxConfigurationDetailExceptions.forEach((element, index) => {
        if (element.id == editData.id) {
          editindex = index;
        }
      });
      //this.taxConfigurationDetailExceptions.splice(editindex, 1);
      this.taxConfigurationDetailExceptions[editindex] = this.itemException;
      this.tableComponent.refresh();
      //this.itemException[this.edititemIndex].iseditmode = false;
    } else {
      if (this.itemException === undefined) {
        this.itemException = new TaxConfigurationDetailExceptionModel();
      } else {
        this.taxConfigurationDetailExceptions.push(this.itemException);
        this.prepareDataSource();
        this.tableComponent.refresh();
        // this.item.push(this.itemException);
      }
    }
    this.itemException = new TaxConfigurationDetailExceptionModel();
    this.itemException.taxConfigure = new Array<TaxConfigure>();
    this.TaxData.forEach((element1) => {
      const model = new TaxConfigure();
      model.taxComponentStandardTaxValue = "0";
      model.taxComponentStandardTax = element1.id;
      model.taxComponentStandardTaxName = element1.name;
      this.itemException.taxConfigure.push(model);
    });
    this.IsEditMode = false;
    // this.itemException = new TaxConfigurationDetailExceptionModel();
    // this.itemException.taxConfigure = [];
    // this.submitted = false;
  }

  checkValue(event, textboxid) {
    var textValue = Number(event.target.value);
    if (textValue > 100) {
      textValue = 0;
    }
    var childValue = 0;
    var childerElement = this.itemException.taxConfigure.length - 1;
    if (textboxid == this.Id) {
      childValue = textValue / childerElement;
      this.itemException.taxConfigure.forEach((element) => {
        if (element.taxComponentStandardTax != this.Id) {
          element.taxComponentStandardTaxValue = childValue.toString();
        }
      });
    } else if (textValue != NaN && textboxid != this.Id) {
      var total = 0;
      this.itemException.taxConfigure.forEach((element) => {
        if (
          element.taxComponentStandardTax != this.Id &&
          element.taxComponentStandardTax != textboxid
        ) {
          total = total + Number(element.taxComponentStandardTaxValue);
        }
      });
      if (total + textValue <= 100) {
        this.itemException.taxConfigure[0].taxComponentStandardTaxValue = (
          total + textValue
        ).toString();
      } else {
        event.target.value = 0;
      }
    }
    var data = event;
    var textbox = textboxid;
  }

  save() {
    this.additemcontact();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    // Only handle shortcuts when modal is open
    const modalElement = document.querySelector('.modal.show');
    if (!modalElement) {
      return;
    }

    // Ctrl+S: Save
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.save();
      return;
    }

    // Alt+Shift+X: Cancel
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.modalService.dismissAll();
      return;
    }

    // Escape: Close modal
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.modalService.dismissAll();
      return;
    }
  }
}

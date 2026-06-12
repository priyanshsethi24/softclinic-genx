import { Component, ElementRef, HostListener, OnInit, ViewChild } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  MaskDateInputComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { TaxComponents, TaxConfigurationDetail, TaxConfigurationModel, UITaxModel, VisitTypeData } from '../../models/tax-configuration-model';
import { TaxConfigurationService } from '../../services/tax-configuration-service';
import { TaxService } from '../../services/tax-service';
import { TaxModel } from '../../models/Tax-model';
import { TaxConfigurationDetailValuesModel } from '../../models/tax-configuration-detail-values-model';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ExceptionTaxConfigurationComponent } from './exception-tax-configuration/exception-tax-configuration.component';
import { TaxConfigurationDetaiModel } from '../../models/tax-configuration-detail-model';
import { TaxConfigurationDetailExceptionModel } from '../../models/tax-configuration-detail-exception-model';
import { BillingService } from '../../services/billing-service';
import { SharedService } from '../../services/shared.service';
import momentImported from 'moment';

const moment = momentImported;
@Component({
  selector: 'acc-tax-configuration-detail',
  templateUrl: './tax-configuration-detail.component.html',
  styleUrls: ['./tax-configuration-detail.component.scss']
})
export class TaxConfigurationDetailComponent implements OnInit {
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild('exceptionTaxConfigurationComponent', { static: false }) exceptionTaxConfigurationComponent: ExceptionTaxConfigurationComponent;
  item: TaxConfigurationModel;
  itemresponse: TaxConfigurationModel = new TaxConfigurationModel();
  itemTaxConfiguration: TaxConfigurationDetailValuesModel = new TaxConfigurationDetailValuesModel();

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Status: new FormControl(null),
    FromDate: new FormControl("", Validators.required),
    FromTime: new FormControl("", Validators.required),
    ToDate: new FormControl("", Validators.required),
    ToTime: new FormControl("", Validators.required),
    FacilityId: new FormControl("", Validators.required),
  });
  public Id: string;

  closeResult: string;
  TaxData1: any = [];
  TaxData: any = [];
  VisitData: any = [];
  submitted = false;
  module: string = "TAXCONFIGURATION";
  taxConfigurationType = ['Service', 'Medication'];
  taxConfigurationDetailValues: TaxConfigurationDetailValuesModel[] = new Array<TaxConfigurationDetailValuesModel>();
  public taxConfigurationDetailExceptions: TaxConfigurationDetailExceptionModel[] = new Array<TaxConfigurationDetailExceptionModel>();
  uITaxModel: UITaxModel = new UITaxModel();
  facilityData: any = [];

  @ViewChild('dateControltoDate', { static: false }) public dateControltoDate: MaskDateInputComponent;
  @ViewChild('dateControlFromDate', { static: false }) public dateControlFromDate: MaskDateInputComponent;
  disableConfig: any;
  constructor(private taxConfigurationService: TaxConfigurationService,
    private taxService: TaxService,
    public modalService: NgbModal,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private billingService: BillingService,
    private sharedService: SharedService) { }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.item = new TaxConfigurationModel();
    this.item.taxConfigurationDetails = new Array<TaxConfigurationDetaiModel>();
    this.sharedService.getfacilitylist("", "").then((response: any) => {
      this.facilityData = response.value;
      if (response.value?.length) {
        this.item.facilityId = response.value[0].id;
        this.getFacilityName(this.item.facilityId);
        this.formGroup.patchValue(
          { FacilityId: this.item.facilityId },
          { emitEvent: false },
        );
      }
    });
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.taxConfigurationService
          .gettax(id)
          .then((response) => {
            this.item = response;
            this.formGroup.controls["Code"].setValue(this.item.code);
            this.formGroup.patchValue(
              { FacilityId: this.item.facilityId },
              { emitEvent: false },
            );
            if (!this.dateControlFromDate.dateValue)
              this.dateControlFromDate.setDate(this.item.fromDate.toString());
            if (!this.dateControltoDate.dateValue)
              this.dateControltoDate.setDate(this.item.toDate.toString());

            this.itemresponse = response;
            this.getFacilityName(response.facilityId);
            this.taxService.fetch_Enum("VisitTypeList").then((response: any) => {
              this.VisitData = response;
            });
            this.taxService.getalllist().then((response: any) => {
              this.TaxData = response;

              this.VisitData.forEach(visit => {
                var visitTypeData = new VisitTypeData();
                visitTypeData.visitType = visit.displayName;
                visitTypeData.taxconfigurationCode = this.itemresponse.id;
                var itemvisitresponse = this.itemresponse.taxConfigurationDetails.filter(f => f.visitType == visit.displayName);
                this.TaxData.forEach(tax => {
                  var taxComponents = new TaxComponents();
                  taxComponents.taxId = tax.id;
                  taxComponents.taxName = tax.displayName;
                  this.taxConfigurationType.forEach(taxType => {
                    var itermservicetax = itemvisitresponse.length > 0 ? itemvisitresponse?.filter(f => f.servicesMedications == taxType)[0].taxConfigurationDetailValues.filter(f => f.taxComponentSubComponent == tax.id)[0] : undefined;
                    var taxConfigurationDetail = new TaxConfigurationDetail();
                    taxConfigurationDetail.taxConfigurationDetailsId = itemvisitresponse.length > 0 ? itemvisitresponse?.filter(f => f.servicesMedications == taxType)[0].id : "";
                    if(itermservicetax) {
                      taxConfigurationDetail.id = itermservicetax.id;
                      taxConfigurationDetail.taxConfigurationType = taxType;
                      taxConfigurationDetail.applicable = itermservicetax.applicable;
                      taxConfigurationDetail.standardTaxValue = itermservicetax.standardTaxValue;
                      taxConfigurationDetail.isexception = itermservicetax.isexception;
                      taxConfigurationDetail.taxId = tax.id;
                      taxConfigurationDetail.taxParentId = tax.parentId;
                      taxConfigurationDetail.taxconfigurationdetailCode = itermservicetax.taxconfigurationdetailCode;
                      taxConfigurationDetail.taxConfigurationDetailExceptions = itermservicetax.taxConfigurationDetailExceptions;
                    } else {
                      taxConfigurationDetail.id = "";
                      taxConfigurationDetail.taxConfigurationType = taxType;
                      taxConfigurationDetail.applicable = false;
                      taxConfigurationDetail.standardTaxValue = 0;
                      taxConfigurationDetail.isexception = false;
                      taxConfigurationDetail.taxId = tax.id;
                      taxConfigurationDetail.taxParentId = tax.parentId;
                      taxConfigurationDetail.taxconfigurationdetailCode = ""
                      taxConfigurationDetail.taxConfigurationDetailExceptions = [];
                    }
                    if (taxComponents.TaxConfigurationDetail == undefined) { taxComponents.TaxConfigurationDetail = []; }
                    taxComponents.TaxConfigurationDetail.push(taxConfigurationDetail);
                  });
                  if (visitTypeData.taxComponents == undefined) { visitTypeData.taxComponents = []; }
                  visitTypeData.taxComponents.push(taxComponents);
                });
                if (this.uITaxModel.visitTypeTaxConfiguration == undefined) { this.uITaxModel.visitTypeTaxConfiguration = []; }
                this.uITaxModel.visitTypeTaxConfiguration.push(visitTypeData);
              });
            });

            console.log(this.item);
          });

      }
      else {
        this.item.status = "ACTIVE";
        this.taxService.fetch_Enum("VisitTypeList").then((response: any) => {
          this.VisitData = response;
          this.taxService.getalllist().then((response: any) => {
            this.TaxData = response;
            this.VisitData.forEach(visit => {
              var visitTypeData = new VisitTypeData();
              visitTypeData.visitType = visit.displayName;
              this.TaxData.forEach(tax => {
                var taxComponents = new TaxComponents();
                taxComponents.taxId = tax.id;
                taxComponents.taxName = tax.displayName;
                this.taxConfigurationType.forEach(taxType => {
                  var taxConfigurationDetail = new TaxConfigurationDetail();
                  taxConfigurationDetail.taxConfigurationType = taxType;
                  taxConfigurationDetail.applicable = false;
                  taxConfigurationDetail.standardTaxValue = 0;
                  taxConfigurationDetail.isexception = false;
                  taxConfigurationDetail.taxId = tax.id;
                  taxConfigurationDetail.taxParentId = tax.parentId;
                  if (taxComponents.TaxConfigurationDetail == undefined) { taxComponents.TaxConfigurationDetail = []; }
                  taxComponents.TaxConfigurationDetail.push(taxConfigurationDetail);
                });
                if (visitTypeData.taxComponents == undefined) { visitTypeData.taxComponents = []; }
                visitTypeData.taxComponents.push(taxComponents);
              });
              if (this.uITaxModel.visitTypeTaxConfiguration == undefined) { this.uITaxModel.visitTypeTaxConfiguration = []; }
              this.uITaxModel.visitTypeTaxConfiguration.push(visitTypeData);
            });
          });
        });
        this.taxService.getalllist().then((response: any) => {
          this.TaxData = response;
          this.TaxData.forEach(element => {
            const model = new TaxConfigurationDetailValuesModel();
            model.id = "";
            model.applicable = false;
            model.isexception = false;
            model.standardTaxValue = null;
            model.taxComponentSubComponent = element.id;
            model.taxComponentSubComponentName = element.displayName;
            model.parentId = element.parentId;
            model.taxConfigurationDetailExceptions = this.taxConfigurationDetailExceptions;
            model.taxconfigurationdetailCode = "";
            this.taxConfigurationDetailValues.push(model);
          });
          this.taxService.fetch_Enum("VisitTypeList").then((response: any) => {
            this.VisitData = response;
            this.VisitData.forEach(visit => {
              this.taxConfigurationType.forEach(tctype => {
                const model = new TaxConfigurationDetaiModel();
                model.id = "";
                model.taxconfigurationCode = "";
                model.visitType = visit.displayName;
                model.servicesMedications = tctype;
                model.taxConfigurationDetailValues = this.taxConfigurationDetailValues;
                this.item.taxConfigurationDetails.push(model);
              });
            });
            console.log(this.item);
          });
        });

      }
    });
  }

  filterMainItemsOfType(taxConftype) {
    return this.item.taxConfigurationDetails.filter(x => x.servicesMedications == taxConftype);
  }

  filterItemsOfType(visitType, taxConftype) {
    return this.item.taxConfigurationDetails.filter(x => x.visitType == visitType && x.servicesMedications == taxConftype);
  }

  configure() { }
  onConfigureChange(event) {
    event.isexception = !event.isexception;
    if(event.isexception) {
      this.disableConfig = true;
    } else {
      this.disableConfig = false;
    }
  }
  onConfogureMedicaionChange(itemTaxConfiguration) { }
  onApplicableChange(event) {
    event.applicable = !event.applicable;
  }
  save($event?: Event) {
    // Disable save button to prevent double-clicks
    const raw = ($event?.target || ($event as any)?.srcElement) as HTMLElement | undefined;
    const button = (raw?.closest?.("button") ?? raw) as HTMLElement | undefined;
    button?.setAttribute("disabled", "true");
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    this.IsValidDate(this.item.fromDate, 'FromDate');
    this.IsValidDate(this.item.toDate, 'ToDate');
    if(this.formGroup.invalid) {
      button?.removeAttribute("disabled");
      return;
    }
    this.item.taxConfigurationDetails = [];
    if(this.uITaxModel && this.uITaxModel.visitTypeTaxConfiguration && this.uITaxModel.visitTypeTaxConfiguration.length > 0) {
      var visitTypeTaxConfiguration = this.uITaxModel.visitTypeTaxConfiguration;
      visitTypeTaxConfiguration.forEach(visitTypeElement => {
        this.taxConfigurationType.forEach(taxType => {
          var taxConfigurationDetaiModel = new TaxConfigurationDetaiModel();
          taxConfigurationDetaiModel.visitType = visitTypeElement.visitType;
          taxConfigurationDetaiModel.taxconfigurationCode = visitTypeElement.taxconfigurationCode;
          taxConfigurationDetaiModel.servicesMedications = taxType;
          taxConfigurationDetaiModel.taxConfigurationDetailValues = [];
          visitTypeElement.taxComponents.forEach(taxElement => {
            var detail = taxElement.TaxConfigurationDetail.filter(x => x.taxConfigurationType == taxType)[0];
            if(detail) {
              taxConfigurationDetaiModel.id = detail.taxConfigurationDetailsId;
              var taxConfigurationDetailValues = new TaxConfigurationDetailValuesModel();
              taxConfigurationDetailValues.id = detail.id;
              taxConfigurationDetailValues.applicable = (detail.applicable === undefined ? false : detail.applicable);
              taxConfigurationDetailValues.standardTaxValue = detail.standardTaxValue;
              taxConfigurationDetailValues.isexception = (detail.isexception === undefined ? false : detail.isexception);
              taxConfigurationDetailValues.parentId = detail.taxParentId;
              taxConfigurationDetailValues.taxComponentSubComponent = detail.taxId;
              taxConfigurationDetailValues.taxconfigurationdetailCode = detail.taxconfigurationdetailCode;

              taxConfigurationDetailValues.taxConfigurationDetailExceptions = (detail.taxConfigurationDetailExceptions === undefined ? [] : detail.taxConfigurationDetailExceptions);
            }
            taxConfigurationDetaiModel.taxConfigurationDetailValues.push(taxConfigurationDetailValues);

          });
          this.item.taxConfigurationDetails.push(taxConfigurationDetaiModel);
        });
      });
    }

    if(this.item.id) {
      this.taxConfigurationService.update(this.item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    } else {
      this.taxConfigurationService.create(this.item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }
  openfunction(content) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }
  private getDismissReason(reason: any): string {
    if(reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if(reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }
  public openContact(content, event) {
    this.Id = event.taxId;
    if(!event.taxConfigurationDetailExceptions) {
      event.taxConfigurationDetailExceptions = [];
    }
    this.taxConfigurationDetailExceptions = event.taxConfigurationDetailExceptions;
    const modal = this.modalService.open(content, {
      size: "lg",
    });
    modal.result.then(() => { console.log('When user closes'); }, () => {

    });
  }
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["accounts/tax-configuration"]);
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  ////01-02-21////
  focusOutFunction(event, fcName) {
    if(event.target.value.length > 0) {
      this.IsValidDate(event.target.value, fcName);
    }
  }

  // IsValidDate(inputDate, fcName) {
  //   var date = Date.parse(inputDate);
  //   if (isNaN(date)) {
  //     this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
  //   } else {
  //     if (new Date(inputDate).getFullYear().toString().length != 4) {
  //       this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
  //     } else {
  //       this.formGroup.controls[fcName].setErrors(null);
  //     }
  //   }
  // }

  IsValidDate(inputDate, fcName) {
    try {
      if(inputDate) {
        var dateobj = moment(inputDate);
        if (dateobj.isValid() === false) {
          this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
        }
        else {
          this.formGroup.controls[fcName].setErrors(null);
        }
      } else {
        this.formGroup.controls[fcName].setErrors({ 'required': true });

      }
    } catch {
      this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
    }
  }


  onDateChange(datevalue, fieldName) {
    if (fieldName === 'FromDate')
      this.item.fromDate = datevalue;
    else if(fieldName === 'ToDate') {
      this.item.toDate = datevalue;

    }
  }

  getFacilityName(id) {
    this.facilityData.forEach(element => {
      if (element.id == id)
        this.item.name = element.displayName;
    });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    // Skip if exception modal is open
    const modalElement = document.querySelector('.modal.show');
    if (modalElement) {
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
      this.onBackClick();
      return;
    }

    // Escape: Cancel/Back
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
  }
}

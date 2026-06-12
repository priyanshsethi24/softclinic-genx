import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { InvoiceMaster } from '../../models/invoice-master';
import { ActivatedRoute } from '@angular/router';
import { PatientregistrationService } from 'patient-service-app';
import { DomSanitizer } from '@angular/platform-browser';
import { CommonDropdownModel, CommonMethod, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { DatePipe } from '@angular/common';
import { SharedService } from '../../services/shared.service';
import { InvoiceServiceDetail } from '../../models/invoice-service-detail';
import { BillingService } from '../../services/billing-service';
import { Location } from '@angular/common';
import { BillAmendmentModel } from '../../models/bill-amendment-model';

@Component({
  selector: 'acc-bill-amendment',
  templateUrl: './bill-amendment.component.html',
  styleUrls: ['./bill-amendment.component.scss']
})
export class BillAmendmentComponent implements OnInit {
  @ViewChild("invoiceServiceItem", { static: true })
  public invoiceServiceItemTable: InlineEditableTableComponent;

  itemInvoice: InvoiceMaster = new InvoiceMaster();
  GenderData: CommonDropdownModel[] = [];
  consultingdoctorData: CommonDropdownModel[] = [];
  doctorId: string;
  filteredServiceData: any;
  itemData: CommonDropdownModel[] = [];
  item: BillAmendmentModel = new BillAmendmentModel();

  constructor(private route: ActivatedRoute,
    public patientregistrationService: PatientregistrationService,
    public sanitizer: DomSanitizer,
    public sharedService: SharedService,
    public commonMethod: CommonMethod,
    private datepipe: DatePipe,
    public billingService: BillingService,
    private location: Location,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    this.route.params.subscribe(async (params) => {
      this.itemInvoice.patientId = params["patientId"];
      // this.itemInvoice.visitTypeId = params["visitTypeId"];
      this.itemInvoice.id = params["invoiceId"];
      this.doctorId = params["doctorId"];

      this.itemInvoice.invoiceDate = new Date();
      this.itemInvoice.invoiceServiceDetails = new Array<InvoiceServiceDetail>();
      this.itemInvoice.invoiceMasterDetail.settlementType = "FullSettlement";

      if(this.itemInvoice.patientId) {
        this.getPatientDetail(this.itemInvoice.patientId);
      }
      if(this.itemInvoice.id) {
        this.bindInvoiceDataByID();
      }
    });
  }

  bindInvoiceDataByID() {
    this.billingService.getInvoice(this.itemInvoice.id).then(
      async (response: any) => {
        let billingData: any[] = [];
        response.invoiceServiceDetails.forEach(item => {
          let parsedDrugs = item.invoiceServiceItemDetails;
          item.invoiceServiceItemDetails.map(x => {
            x.serviceDate = this.datepipe.transform(x.serviceDate, this.commonMethod.datepipeFormat);
            x.code = response.code;
          });
          billingData.push(...parsedDrugs);
        });
        var serviceIds = billingData.map(k => k.serviceId);
        await this.BindServiceData(serviceIds);
        billingData.forEach(x => {
          if (this.filteredServiceData.length > 0) {
            const matchedService = this.filteredServiceData.find(y => y.id === x.serviceId);
            x.serviceName = matchedService ? matchedService.displayName : "";
          } else {
            x.serviceName = (this.itemData.find(y => y.id === x.serviceId)?.displayName) ?? "";
          }
        });

        this.invoiceServiceItemTable.dataSource.data = billingData;
      });
  }

  async getPatientDetail(patientId: string) {
    this.patientregistrationService
      .getPatientregistration(patientId)
      .then((mainResponse) => {
        if(mainResponse["patientPhotographDetail"]) {
          this.itemInvoice.imagePath = this.sanitizer.bypassSecurityTrustUrl(
            mainResponse["patientPhotographDetail"].imagePath
          );
        }
        this.BindMasterData().then(() => {
          this.sharedService
            .getPatientregistrationcrno(mainResponse["code"])
            .then((response) => {
              this.itemInvoice.firstName = response.patregi.firstName;
              this.itemInvoice.lastName = response.patregi.lastName;
              if(this.itemInvoice.lastName == null) {
                this.itemInvoice.lastName = "";
              }
              this.itemInvoice.displayName = response.patregi.displayName;
              // this.itemInvoice.displayCode = response.patregi.code;
              this.itemInvoice.dob = this.datepipe.transform(
                response.patregi.dob,
                this.commonMethod.datepipeFormat
              );
              if (this.GenderData.length > 0)
                this.itemInvoice.gender = this.GenderData.find(
                  (x) => x.id == response.patregi.gender
                ).displayName;
              this.itemInvoice.mobileNo =
                response.patientContactDetail.mobileNo;
              this.itemInvoice.middleName = response.patregi.middleName;
              this.itemInvoice.patientId = response["id"];
              this.itemInvoice.doctorName = this.consultingdoctorData.find(
                (x) => x.id === this.doctorId
              )?.displayName;

              if (
                response &&
                response["patientPhotographDetail"] &&
                response["patientPhotographDetail"].imagePath != null &&
                response["patientPhotographDetail"].imagePath != "" &&
                response["patientPhotographDetail"].imagePath != undefined
              )
                this.itemInvoice.imagePath =
                  this.sanitizer.bypassSecurityTrustUrl(
                    response["patientPhotographDetail"].imagePath
                  );
              else if (this.itemInvoice.gender == "Female")
                this.itemInvoice.imagePath =
                  this.sanitizer.bypassSecurityTrustUrl(
                    "./assets/images/avatars/female-shape.png"
                  );
              else
                this.itemInvoice.imagePath =
                  this.sanitizer.bypassSecurityTrustUrl(
                    "./assets/images/avatars/man-shape.png"
                  );

              this.itemInvoice.ageGender = this.commonMethod.CalculateAgeGender(
                response.patregi.dob,
                this.itemInvoice.gender,
                true
              );
              this.commonMethod
                .generateAddressFromObject(response["patientContactDetail"])
                .then((add) => {
                  this.itemInvoice.address = add;
                });
            });
        });
      });
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if(!current.GenderData || current.GenderData.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.patientregistrationService.fetch_Enum("Gender"),
          this.sharedService.geConsultingDoctorList(),
        ]).then(function (response: any) {
          current.GenderData = response[0];
          current.consultingdoctorData = response[1];
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  private BindServiceData(serviceIds: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getserviceslist("id in( " + serviceIds + ")", "serviceSynonymName,id,name,displayName"),
        this.sharedService.getitemlist("id in (" + serviceIds + ")", "id,name,displayName"),
      ]).then(function (response: any) {
        current.filteredServiceData = response[0].value;
        current.filteredServiceData.forEach(element => {
          element.name = element.serviceSynonymName ?? element.displayName;
          element.displayName = element.serviceSynonymName ?? element.displayName;
        });
        current.itemData = response[1].value;
        resolve();
      });
    });
  }

  onSaveClick() {
    let selectedData = this.invoiceServiceItemTable.dataSource.data.filter(x => x.select == true);
    let selectedServiceItemIds = selectedData.map(x => x.id);
    if (!(selectedServiceItemIds.length > 0)) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.billAmendmentServiceNotSelected")
      );
      return;
    }

    const grouped = selectedData.reduce((acc, item) => {
      if(!acc[item.serviceGroupName]) {
        acc[item.serviceGroupName] = [];
      }
      acc[item.serviceGroupName].push(item.id);
      return acc;
    }, {} as { [key: number]: any[] });

    this.item.serviceGroupData = grouped;
    this.item.invoiceId = this.itemInvoice.id;
    this.item.serviceItemId = selectedServiceItemIds;

    this.billingService
      .billAmendment(this.item)
      .then((response) => {
        if(response) {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.location.back();
        }
      });
    console.log(this.invoiceServiceItemTable.dataSource.data)
  }

  onClose() {
    this.location.back();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.onSaveClick();
      return;
    }
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.onClose();
      return;
    }
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.onClose();
      return;
    }
  }

  onSelectFilterCheckbox(event, row) {
    row.select = !row.select;
    // this.filterServiceItemTableBasedOnCheckbox();
  }
}

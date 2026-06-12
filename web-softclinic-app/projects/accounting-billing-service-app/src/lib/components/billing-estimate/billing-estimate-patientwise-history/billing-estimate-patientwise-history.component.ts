import {
  Component,
  Input,
  OnInit,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import {
  CommonMethod,
  Filter,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../../services/shared.service";
import { DatePipe } from "@angular/common";
import { JwtHelperService } from "@auth0/angular-jwt";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { BillingService } from "../../../services/billing-service";
import moment from "moment";

@Component({
  selector: "acc-billing-estimate-patientwise-history",
  templateUrl: "./billing-estimate-patientwise-history.component.html",
  styleUrls: ["./billing-estimate-patientwise-history.component.css"],
})
export class BillingEstimatePatientwiseHistoryComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() patientId: string = "";
  @Input() tableListName: string = "Billing-Estimate-Patientwise-History-list";
  printRights: boolean = false;
  pdfSrc: any;
  fileNameOfPdf: any;
  is64string: any;
  fromdate: any;
  todate: any;

  constructor(
    private sharedservice: SharedService,
    private datepipe: DatePipe,
    public jwtHelperService: JwtHelperService,
    public common: CommonMethod,
    public billingService: BillingService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService
  ) {}

  ngOnInit(): void {
    this.bindTable(this.patientId, "", "");
  }

  HistoryformGroup = new FormGroup({
    fromdate: new FormControl("", Validators.required),
    todate: new FormControl("", Validators.required),
  });

  bindTable(patientId: string, fromdate: string, todate: string) {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    this.tableComponent.bind(
      (filter: Filter) =>
        new Promise((resolve, reject) => {
          this.sharedservice
            .getPatientwiseBillingEstimateHistory(
              filter,
              "",
              patientId,
              fromdate,
              todate
            )
            .then(async (response: any) => {
              console.log("Billing Estimate records by patientId:", response);

              // const transformedData = {
              //   ...response,
              //   body: await Promise.all(response.body.map(item => this.transformData(item))) // Use async transformData
              // };

              const transformedBody = await Promise.all(
                response.body.map(async (item) => ({
                  ...item, // Keep all other properties unchanged
                  createdAt: this.datepipe.transform(
                    item.createdAt,
                    "dd/MM/yyyy"
                  ),
                  estimateamount: await this.getEstimateAmount(
                    item.billingEstimentServiceItemDetail
                  ),
                }))
              );

              const transformedData = {
                ...response,
                body: transformedBody, // Only update body with modified estimateamount & createdAt
              };

              SwalLoaderUtility.hideLoader(); // Close the loading popup when data is loaded successfully
              resolve(transformedData);
              // resolve(response.body);
            })
            .catch((error) => {
              console.error("Error fetching billing estimate history:", error);
              SwalLoaderUtility.hideLoader();
              reject(error);
            });
        })
    );
    this.tableComponent.refresh();
  }

  // async transformData(item: any): Promise<any> {
  //   return {
  //     // id: item.id,
  //     createdAt: this.datepipe.transform(item.createdAt, 'dd/MM/yyyy'),
  //     code: item.code,
  //     estimateamount: await this.getEstimateAmount(item.billingEstimentServiceItemDetail),
  //     userNames: item.userNames
  //   };
  // }

  async getEstimateAmount(data: any) {
    var estimateamount = 0;

    for (let index = 0; index < data.length; index++) {
      const amount = data[index].amount;
      estimateamount = estimateamount + amount;
    }
    return estimateamount;
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "print",
      title: "Common.Print",
      click: (row: any) => {
        this.printData(row.id);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true; // Always enable delete
      },
    },
  ];

  printData(estimateId: any) {
    this.checkBillingPrintRights();
    if (this.printRights == true) {
      if (estimateId != undefined) {
        SwalLoaderUtility.showLoader();

        this.billingService
          .billingEstimentpdfServiceGenerate(estimateId, "A4", "SAVE")
          .then((htmlresponse) => {
            SwalLoaderUtility.hideLoader();
            this.fileNameOfPdf = "BillingEstimate-" + htmlresponse.uuid;
            this.pdfSrc = "data:text/html;base64," + htmlresponse.base64String;
            //this.clearAll();
            this.is64string = true;
          });
      } else {
        SwalLoaderUtility.hideLoader();
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "BillingEstimate.BillEstimateNotGenerated"
          )
        );
        return;
      }
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.RoleRightsMsg")
      );
    }
  }

  checkBillingPrintRights() {
    var tokenValue = this.jwtHelperService.decodeToken(
      localStorage.getItem("access_token")
    );
    if (tokenValue) {
      var permission = tokenValue.Permission;
      permission = JSON.parse(permission);
      var getfilterPermistion = permission.find(
        (x) => x.Name == "Billing Reports" || x.Name == "CB"
      );
      var count = parseInt(getfilterPermistion.permission);
      if (this.common.getRights(count, 16)) {
        this.printRights = true;
      }
    }
  }

  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "FromDate") {
      this.fromdate = datevalue._d.toDateString();
      if (this.fromdate == null || this.fromdate == undefined) {
        this.fromdate = "";
      }
    }
    if (fieldName === "ToDate") {
      this.todate = datevalue._d.toDateString();
      if (this.todate == null || this.todate == undefined) {
        this.todate = "";
      }
    }
  }

  searchPatientwiseEstimate() {
    if (this.fromdate == undefined || this.fromdate == null) {
      this.formValidationService.showFailerToast("Please select fromdate.");
      return;
    } else if (this.todate == undefined || this.todate == null) {
      this.formValidationService.showFailerToast("Please select todate.");
      return;
    } else {
      const startDate = moment(this.fromdate).toDate();
      const endDate = moment(this.todate).toDate();
      if (endDate < startDate) {
        this.formValidationService.showFailerToast(
          "Please select valid fromdate and todate"
        );
        return;
      } else {
        this.bindTable(this.patientId, this.fromdate, this.todate);
      }
      // this.tableComponent.refresh();
    }
  }

  clearsearchPatientwiseEstimate() {
    this.fromdate = undefined;
    this.todate = undefined;
    this.bindTable(this.patientId, "", "");
  }
}

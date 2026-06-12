import { DatePipe } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  OrdermasterModel,
  ResourceTranslationService,
} from "pck-general-components";
import { MedicationdetailsModel } from "../../models/medicationdetails-model";
import { DirectionmasterService } from "../../services/directionmaster-service";
import { DurationmasterService } from "../../services/durationmaster-service";
import { FrequencymasterService } from "../../services/frequencymaster-service";
import { PatientorderService } from "../../services/patientorder-service";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "cpoe-prescription-detail",
  templateUrl: "./prescription-detail.component.html",
  styleUrls: ["./prescription-detail.component.scss"],
})
export class PrescriptionDetailComponent implements OnInit {
  @Input() medicationPrintData: MedicationdetailsModel[];
  item: OrdermasterModel = new OrdermasterModel();
  @Input() patientId: string;
  @Input() facilityId: string;
  @Input() visitNumberId: string;
  @Input() appIds: any[] = [];
  @Input() isVisitHistory: boolean = false;
  @Input() isPrescription: boolean = false;
  @Input() isSummaryReport: boolean = false;
  @Input() language: string = "";

  drugmoduleList: any;
  frequencyData: any;
  directionData: any;
  routeData: any;
  durationData: any;
  JsonData: any;
  drugFormData: any;
  enData: any;
  hnData: any;
  orderId: string;
  appointmentId: any;
  maxDurationDays: number = 0;
  dosageDisplay: string;
  OutpatientConfigurations: any;
  ShowTotalPrescription: boolean;
  ShowGenericName: boolean;
  totalQuantity: number;
  drugGenDipsplay: any;

  constructor(
    private patientorderService: PatientorderService,
    public translationService: ResourceTranslationService,
    private sharedservice: SharedService,
    private frequencyservice: FrequencymasterService,
    private dureationservice: DurationmasterService,
    public directionmasterService: DirectionmasterService,
    public datepipe: DatePipe,
    public commonmethod: CommonMethod
  ) {}

  ngOnInit() {}

  bindOrderByPatientIdVisitNumber(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.medicationPrintData = [];

      this.patientorderService
        .getOrderByPatientIdVisitNumberMultiOrder(
          this.patientId,
          this.appointmentId
        )
        .then(async (multiOrder: any) => {
          await this.BindMasterData();
          this.medicationPrintData = [];
          for(let index = 0; index < multiOrder.length; index++) {
            const response = multiOrder[index];
            this.item = new OrdermasterModel();
            if(response) {
              this.item = response;
              this.item.orderdetails = (this.item.orderdetails || []).filter(
                (o) => o.status !== "DELETED"
              );
              var moduleIds = this.item.orderdetails
                ? this.item.orderdetails.map((k) => k.moduleId)
                : "00000000-0000-0000-0000-000000000000";
              if(moduleIds.length == 0) {
                moduleIds = "00000000-0000-0000-0000-000000000000";
              }
              await this.bindMedicationData(moduleIds); //.then(() => {
              this.item.orderdetails = this.sortList(this.item.orderdetails);
              for(let child = 0;
                child < this.item.orderdetails.length;
                child++
              ) {
                const childelement = this.item.orderdetails[child];
                if(childelement.moduleName == "Drugs" ||
                  childelement.moduleName == "IV Fluids"
                ) {
                  let medicationordermodel = {} as MedicationdetailsModel;
                  medicationordermodel = JSON.parse(childelement.otherDetail);
                  this.item.detail = medicationordermodel.specialInstructions;
                  const drugName = this.drugmoduleList.find(
                    (x) => x.id === childelement.moduleId
                  );
                  if(drugName) {
                    this.item.moduleName = drugName.name;
                  }

                  var orderdate = this.datepipe.transform(
                    new Date(response.orderDate),
                    this.commonmethod.datepipeFormat
                  );
                  var startDateAndTime = this.datepipe.transform(
                    new Date(medicationordermodel.startDateAndTime),
                    this.commonmethod.datepipeFormat
                  );

                  if(orderdate === startDateAndTime) {
                    medicationordermodel.startDateAndTime = " ";
                  } else {
                    medicationordermodel.startDateAndTime =
                      "(" + startDateAndTime + ")";
                  }

                  medicationordermodel.frequency = this.frequencyData.find(
                    (x) => x.id === medicationordermodel.frequency
                  )
                    ? this.frequencyData.find(
                        (x) => x.id === medicationordermodel.frequency
                      ).name
                    : "";
                  medicationordermodel.directions = this.directionData.find(
                    (x) => x.id === medicationordermodel.directions
                  )
                    ? this.directionData.find(
                        (x) => x.id === medicationordermodel.directions
                      ).name
                    : "";
                  medicationordermodel.routeOfAdministration =
                    this.routeData.find(
                      (x) => x.id === medicationordermodel.routeOfAdministration
                    )
                      ? this.routeData.find(
                          (x) =>
                            x.id === medicationordermodel.routeOfAdministration
                        ).name
                      : "";
                  medicationordermodel.duration = this.durationData.find(
                    (x) => x.id === medicationordermodel.duration
                  )
                    ? this.durationData.find(
                        (x) => x.id === medicationordermodel.duration
                      ).name
                    : "";
                  medicationordermodel.drugForm = this.drugFormData.find(
                    (x) => x.id === medicationordermodel.drugForm
                  )
                    ? this.drugFormData.find(
                        (x) => x.id === medicationordermodel.drugForm
                      ).name
                    : "";
                  console.log("DrugForm Name :", medicationordermodel.drugForm);

                  medicationordermodel.frequencyDisplayName =
                    this.getJSONLanguageData(
                      this.JsonData["FrequencyData"],
                      medicationordermodel.frequency
                    );
                  medicationordermodel.directionsDisplayName =
                    this.getJSONLanguageData(
                      this.JsonData["DirectionData"],
                      medicationordermodel.directions
                    );
                  medicationordermodel.routeOfAdministrationDisplayName =
                    this.getJSONLanguageData(
                      this.JsonData["RouteData"],
                      medicationordermodel.routeOfAdministration
                    );
                  medicationordermodel.durationDisplayName =
                    this.getJSONLanguageData(
                      this.JsonData["DurationData"],
                      medicationordermodel.duration
                    );
                  medicationordermodel.drugFormDisplayName =
                    this.getJSONLanguageData(
                      this.JsonData["DrugFormData"],
                      medicationordermodel.drugForm
                    );
                  // medicationordermodel.intakeUnit = this.getJSONLanguageData(this.JsonData['UnitData'], medicationordermodel.intakeUnit);

                  if(medicationordermodel.dosage) {
                    this.dosageDisplay = medicationordermodel.dosage;
                  } else {
                    this.dosageDisplay = "";
                  }
                  medicationordermodel.MedicationName = this.item.moduleName;
                  this.sharedservice
                    .OutpatientConfigurationsfetchOdata(
                      "facilityId eq " + this.facilityId + "",
                      "*"
                    )
                    .then((response: any) => {
                      this.OutpatientConfigurations = response.value;
                      var shortedArray = [
                        ...this.OutpatientConfigurations.sort(
                          (a, b) =>
                            new Date(b.createdAt).getTime() -
                            new Date(a.createdAt).getTime()
                        ),
                      ];
                      if(this.OutpatientConfigurations.length > 0) {
                        this.ShowTotalPrescription =
                          shortedArray[0].showTotalPrescription;
                        if(this.ShowTotalPrescription == true) {
                          var totalQua = Number(
                            medicationordermodel.totalQuantity
                          );
                          medicationordermodel.totalQuantity = Number(
                            totalQua.toFixed(2)
                          );
                        }

                        this.ShowGenericName = shortedArray[0].showGenericName;
                        if(this.ShowGenericName == true) {
                          var medicationDispayName =
                            medicationordermodel.displayMedication.split(
                              "("
                            )[1];
                          if(medicationDispayName == null ||
                            medicationDispayName == undefined ||
                            medicationDispayName == ""
                          ) {
                            medicationordermodel.drugGenDipsplay = "";
                          } else {
                            medicationordermodel.drugGenDipsplay =
                              "(" + medicationDispayName;
                          }
                        }
                      }
                    });

                  medicationordermodel.freeTextSig =
                    medicationordermodel.intakeUnit +
                    " " +
                    this.dosageDisplay +
                    " " +
                    medicationordermodel.routeOfAdministrationDisplayName +
                    " " +
                    medicationordermodel.frequencyDisplayName +
                    " " +
                    medicationordermodel.directionsDisplayName +
                    " " +
                    medicationordermodel.durationDisplayName;

                  this.medicationPrintData.push(medicationordermodel);
                  if(medicationordermodel["durationDays"] > this.maxDurationDays
                  ) {
                    this.maxDurationDays = Number(
                      medicationordermodel["durationDays"]
                    );
                  }
                  console.log(this.medicationPrintData);
                }
              }
            }
          }
          resolve(multiOrder);
        });
    });
  }

  bindOrderByOrderId(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.medicationPrintData = [];

      this.patientorderService
        .getPatientOrder(this.orderId)
        .then((response) => {
          this.BindMasterData().then((data) => {
            this.item = new OrdermasterModel();
            if(response) {
              this.item = response;
              this.item.orderdetails = (this.item.orderdetails || []).filter(
                (o) => o.status !== "DELETED"
              );
              var moduleIds = this.item.orderdetails
                ? this.item.orderdetails.map((k) => k.moduleId)
                : "00000000-0000-0000-0000-000000000000";
              if(moduleIds.length == 0) {
                moduleIds = "00000000-0000-0000-0000-000000000000";
              }
              this.bindMedicationData(moduleIds).then(() => {
                this.item.orderdetails = this.sortList(this.item.orderdetails);
                for(let child = 0;
                  child < this.item.orderdetails.length;
                  child++
                ) {
                  const childelement = this.item.orderdetails[child];
                  if(childelement.moduleName == "Drugs" ||
                    childelement.moduleName == "IV Fluids"
                  ) {
                    let medicationordermodel = {} as MedicationdetailsModel;
                    medicationordermodel = JSON.parse(childelement.otherDetail);
                    this.item.detail = medicationordermodel.specialInstructions;
                    const drugName = this.drugmoduleList.find(
                      (x) => x.id === childelement.moduleId
                    );
                    if(drugName) {
                      this.item.moduleName = drugName.name;
                    }

                    medicationordermodel.frequency = this.frequencyData.find(
                      (x) => x.id === medicationordermodel.frequency
                    )
                      ? this.frequencyData.find(
                          (x) => x.id === medicationordermodel.frequency
                        ).name
                      : "";
                    medicationordermodel.directions = this.directionData.find(
                      (x) => x.id === medicationordermodel.directions
                    )
                      ? this.directionData.find(
                          (x) => x.id === medicationordermodel.directions
                        ).name
                      : "";
                    medicationordermodel.routeOfAdministration =
                      this.routeData.find(
                        (x) =>
                          x.id === medicationordermodel.routeOfAdministration
                      )
                        ? this.routeData.find(
                            (x) =>
                              x.id ===
                              medicationordermodel.routeOfAdministration
                          ).name
                        : "";
                    medicationordermodel.duration = this.durationData.find(
                      (x) => x.id === medicationordermodel.duration
                    )
                      ? this.durationData.find(
                          (x) => x.id === medicationordermodel.duration
                        ).name
                      : "";
                    medicationordermodel.drugForm = this.drugFormData.find(
                      (x) => x.id === medicationordermodel.drugForm
                    )
                      ? this.drugFormData.find(
                          (x) => x.id === medicationordermodel.drugForm
                        ).name
                      : "";
                    console.log(
                      "DrugForm Name :",
                      medicationordermodel.drugForm
                    );
                    console.log(
                      "Drug Form JSON Data : ",
                      this.JsonData["DrugFormData"]
                    );
                    medicationordermodel.frequencyDisplayName =
                      this.getJSONLanguageData(
                        this.JsonData["FrequencyData"],
                        medicationordermodel.frequency
                      );
                    medicationordermodel.directionsDisplayName =
                      this.getJSONLanguageData(
                        this.JsonData["DirectionData"],
                        medicationordermodel.directions
                      );
                    medicationordermodel.routeOfAdministrationDisplayName =
                      this.getJSONLanguageData(
                        this.JsonData["RouteData"],
                        medicationordermodel.routeOfAdministration
                      );
                    medicationordermodel.durationDisplayName =
                      this.getJSONLanguageData(
                        this.JsonData["DurationData"],
                        medicationordermodel.duration
                      );
                    medicationordermodel.drugFormDisplayName =
                      this.getJSONLanguageData(
                        this.JsonData["DrugFormData"],
                        medicationordermodel.drugForm
                      );
                    // medicationordermodel.intakeUnit = this.getJSONLanguageData(this.JsonData['UnitData'], medicationordermodel.intakeUnit);

                    // var DrugFormaadData = this.drugFormData.find(x => x.id == medicationordermodel.drugForm)
                    // if(DrugFormaadData) {
                    //   medicationordermodel.drugForm = DrugFormaadData.displayName;
                    // }
                    medicationordermodel.MedicationName = this.item.moduleName;

                    if(medicationordermodel.dosage) {
                      this.dosageDisplay = medicationordermodel.dosage;
                    } else {
                      this.dosageDisplay = "";
                    }

                    medicationordermodel.freeTextSig =
                      medicationordermodel.intakeUnit +
                      " " +
                      this.dosageDisplay +
                      " " +
                      medicationordermodel.routeOfAdministrationDisplayName +
                      " " +
                      medicationordermodel.frequencyDisplayName +
                      " " +
                      medicationordermodel.directionsDisplayName +
                      " " +
                      medicationordermodel.durationDisplayName;

                    this.sharedservice
                      .OutpatientConfigurationsfetchOdata(
                        "facilityId eq " + this.facilityId + "",
                        "*"
                      )
                      .then((response: any) => {
                        this.OutpatientConfigurations = response.value;
                        var shortedArray = [
                          ...this.OutpatientConfigurations.sort(
                            (a, b) =>
                              new Date(b.createdAt).getTime() -
                              new Date(a.createdAt).getTime()
                          ),
                        ];
                        this.ShowTotalPrescription =
                          shortedArray[0].showTotalPrescription;
                        if(this.ShowTotalPrescription == true) {
                          var totalQua = Number(
                            medicationordermodel.totalQuantity
                          );
                          medicationordermodel.totalQuantity = Number(
                            totalQua.toFixed(2)
                          );
                        }
                      });

                    //// var totalQua = Number(medicationordermodel.totalQuantity);
                    //// medicationordermodel.totalQuantity = Number((totalQua).toFixed(2));
                    this.medicationPrintData.push(medicationordermodel);
                    if(medicationordermodel["durationDays"] >
                      this.maxDurationDays
                    ) {
                      this.maxDurationDays = Number(
                        medicationordermodel["durationDays"]
                      );
                    }
                  }
                }
              });
              resolve();
            }
          });
        });
    });
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;

      Promise.all<CommonDropdownModel[]>([
        this.frequencyservice.fetchOdata("", "id,name,displayname,value"),
        this.dureationservice.fetchOdata("", "id,name,displayname,days,code"),
        this.sharedservice.RoaListFetchOdata("", "id,name,displayname,code"),
        this.directionmasterService.fetchOdata("", "id,name,displayname,code"),
        this.sharedservice.getDrugFormList("", ""),
      ]).then(function (response: any) {
        current.frequencyData = response[0].value;
        current.durationData = response[1].value;
        current.routeData = response[2].value;
        current.directionData = response[3].value;
        current.drugFormData = response[4].value;
        resolve();
      });
    });
  }

  bindMedicationData(moduleIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getDrugList(
          "id in(" + moduleIds + ")",
          "id,name,displayName"
        ),
      ]).then(function (response: any) {
        current.drugmoduleList = response[0].value;
        resolve();
      });
    });
  }

  getJSONFile(value): Promise<any> {
    return new Promise((resolve) => {
      if(!value) {
        value = "english";
      }
      this.sharedservice
        .getData("/assets/locales/medication-" + value + ".json")
        .subscribe((resulten) => {
          this.JsonData = resulten;
          resolve(resulten);
        });
    });
  }

  getJSONLanguageData(obj, key) {
    var val = obj[key];
    return val;
  }

  ngOnChanges() {
    this.getPatientLanguageWiseMedication();
  }

  async getPatientLanguageWiseMedication() {
    await this.getPatient(this.patientId);
    this.getJSONFile(this.language?.toLowerCase()).then(() => {
      if(this.isSummaryReport) {
        this.medicationPrintData.forEach((element) => {
          console.log("DrugForm Name :", element.drugForm);
          console.log("Drug Form JSON Data : ", this.JsonData["DrugFormData"]);
          element.dosage = element.dosage;
          console.log("Drug Form JSON Data : ", this.JsonData["FrequencyData"]);

          element.frequencyDisplayName = this.getJSONLanguageData(
            this.JsonData["FrequencyData"],
            element.frequency
          );
          element.directionsDisplayName = this.getJSONLanguageData(
            this.JsonData["DirectionData"],
            element.directions
          );
          element.routeOfAdministrationDisplayName = this.getJSONLanguageData(
            this.JsonData["RouteData"],
            element.routeOfAdministration
          );
          element.durationDisplayName = this.getJSONLanguageData(
            this.JsonData["DurationData"],
            element.duration
          );
          element.drugFormDisplayName = this.getJSONLanguageData(
            this.JsonData["DrugFormData"],
            element.drugForm
          );

          this.SetConfiguratioValue();
          // element.intakeUnit = this.getJSONLanguageData(this.JsonData['UnitData'], element.intakeUnit);
        });
        // this.medicationPrintData = [];
        // this.bindOrderByPatientIdVisitNumber();
      } else if(this.isVisitHistory) {
        this.medicationPrintData.forEach((element) => {
          console.log("DrugForm Name :", element.drugForm);
          console.log("Drug Form JSON Data : ", this.JsonData["DrugFormData"]);
          element.dosage = element.dosage;
          element.frequencyDisplayName = this.getJSONLanguageData(
            this.JsonData["FrequencyData"],
            element.frequency
          );
          element.directionsDisplayName = this.getJSONLanguageData(
            this.JsonData["DirectionData"],
            element.directions
          );
          element.routeOfAdministrationDisplayName = this.getJSONLanguageData(
            this.JsonData["RouteData"],
            element.routeOfAdministration
          );
          element.durationDisplayName = this.getJSONLanguageData(
            this.JsonData["DurationData"],
            element.duration
          );
          element.drugFormDisplayName = this.getJSONLanguageData(
            this.JsonData["DrugFormData"],
            element.drugForm
          );
          // element.intakeUnit = this.getJSONLanguageData(this.JsonData['UnitData'], element.intakeUnit);
        });
      }
    });
  }

  SetConfiguratioValue() {
    this.sharedservice
      .OutpatientConfigurationsfetchOdata(
        "facilityId eq " + this.facilityId + "",
        "*"
      )
      .then((response: any) => {
        this.OutpatientConfigurations = response.value;
        var shortedArray = [
          ...this.OutpatientConfigurations.sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          ),
        ];
        if(this.OutpatientConfigurations.length > 0) {
          this.ShowTotalPrescription = shortedArray[0].showTotalPrescription;
          if(this.ShowTotalPrescription == true) {
            var totalQua = Number(this.medicationPrintData[0].totalQuantity);
            this.totalQuantity = Number(totalQua.toFixed(2));
          }

          this.ShowGenericName = shortedArray[0].showGenericName;
          if(this.ShowGenericName == true) {
            this.drugGenDipsplay = this.medicationPrintData[0].drugGenDipsplay;
          } else {
            this.drugGenDipsplay = "";
          }
        }
      });
  }

  getPatient(id): Promise<any> {
    return new Promise((resolve) => {
      this.sharedservice
        .getPacentList("id eq " + id, "Language")
        .then((response: any) => {
          if (response.value[0].language)
            this.language = response.value[0].language;
          else this.language = "ENGLISH";
          resolve(response);
        });
    });
  }

  sortList(data) {
    var sortedData = data.sort((n1, n2) => {
      if(n1.srNo > n2.srNo) {
        return 1;
      }
      if(n1.srNo < n2.srNo) {
        return -1;
      }
      return 0;
    });
    return sortedData;
  }
}

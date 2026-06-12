import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  LabordersModel,
  OrdermasterModel,
  TableComponent,
} from "pck-general-components";
import { ConsumableOrderModel } from "../../../models/consumable-order-model";
import { MedicationdetailsModel } from "../../../models/medicationdetails-model";
import { displayGridData } from "../../../models/ordermaster-model";
import { PatientorderService } from "../../../services/patientorder-service";
import { SharedService } from "../../../services/shared.service";

@Component({
  selector: "cpoe-patient-previous-order-list",
  templateUrl: "./patient-previous-order-list.component.html",
  styleUrls: ["./patient-previous-order-list.component.scss"],
})
export class PatientPreviousOrderListComponent implements OnInit {
  @Output() onOrderSelect = new EventEmitter<any>();
  @Input() Data: OrdermasterModel = new OrdermasterModel();
  @ViewChild("previousOrderTable", { static: true })
  public previousOrderTable: TableComponent;
  @Input() tableListName: string = "Patient-Previous-Order-list";
  labOrderchildlist: OrdermasterModel[] = [];
  childOrderchildlist: OrdermasterModel[] = [];
  Orderchildlist: displayGridData[] = [];

  labmoduleList: CommonDropdownModel[] = [];
  drugmoduleList: CommonDropdownModel[] = [];
  ConsumablemoduleList: CommonDropdownModel[] = [];

  labordermodel: LabordersModel = new LabordersModel();
  medicationordermodel: MedicationdetailsModel = new MedicationdetailsModel();
  consumableOrdermodel: ConsumableOrderModel = new ConsumableOrderModel();

  constructor(
    private patientorderService: PatientorderService,
    public common: CommonMethod,
    private sharedservice: SharedService
  ) {}

  ngOnInit() {
    this.prepareDataSource(this.Data);
  }

  prepareDataSource(element) {
    this.previousOrderTable.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          var invIds = element.orderdetails
            ? element.orderdetails.map((k) => k.moduleId)
            : "00000000-0000-0000-0000-000000000000";
          this.BindMasterData(invIds)
            .then(() => {
              this.Orderchildlist = new Array<displayGridData>();
              for (
                let child = 0;
                child < element.orderdetails.length;
                child++
              ) {
                // const element = this.orderelement.orderdetails[index];
                const childelement = element.orderdetails[child];
                if (childelement.moduleName == "laboratory") {
                  this.labordermodel = JSON.parse(childelement.otherDetail);
                  element.detail = this.labordermodel.serviceOrderDetails;
                  const labName = this.labmoduleList.find(
                    (x) => x.id === childelement.moduleId
                  );
                  if (labName) {
                    element.moduleName = labName.displayName;
                  }

                  let objdisplay = new displayGridData();
                  objdisplay.id = childelement.id;
                  objdisplay.moduleId = childelement.moduleId;
                  objdisplay.mainmoduleName = childelement.moduleName;
                  objdisplay.otherDetail = childelement.otherDetail;
                  objdisplay.taperingDose = childelement.taperingDose;
                  objdisplay.detail = element.detail;
                  objdisplay.moduleName = element.moduleName;
                  // objdisplay.status = element.status;
                  objdisplay.displayStatus = element.orderStatus;
                  this.Orderchildlist.push(objdisplay);
                } else if (
                  childelement.moduleName == "Drugs" ||
                  childelement.moduleName == "IV Fluids"
                ) {
                  this.medicationordermodel = JSON.parse(
                    childelement.otherDetail
                  );
                  element.detail = this.medicationordermodel.freeTextSig;
                  const drugName = this.drugmoduleList.find(
                    (x) => x.id === childelement.moduleId
                  );
                  if (drugName) {
                    element.moduleName = drugName.displayName;
                  }
                  let objdisplay = new displayGridData();
                  objdisplay.id = childelement.id;
                  objdisplay.moduleId = childelement.moduleId;
                  objdisplay.detail = element.detail;
                  objdisplay.mainmoduleName = childelement.moduleName;
                  objdisplay.moduleName = element.moduleName;
                  //objdisplay.status = element.status;
                  // objdisplay.orderStatus = element.orderStatus;
                  objdisplay.displayStatus = element.orderStatus;
                  objdisplay.otherDetail = childelement.otherDetail;
                  objdisplay.taperingDose = childelement.taperingDose;
                  this.Orderchildlist.push(objdisplay);
                } else if (childelement.moduleName == "Consumable") {
                  this.consumableOrdermodel = JSON.parse(
                    childelement.otherDetail
                  );
                  //element.detail = this.consumableOrdermodel.specialInstruction;
                  element.detail = null;
                  const consumableName = this.ConsumablemoduleList.find(
                    (x) => x.id === childelement.moduleId
                  );
                  if (consumableName) {
                    element.moduleName = consumableName.displayName;
                  }

                  let objdisplay = new displayGridData();
                  objdisplay.id = childelement.id;
                  objdisplay.moduleId = childelement.moduleId;
                  objdisplay.mainmoduleName = childelement.moduleName;
                  objdisplay.otherDetail = childelement.otherDetail;
                  objdisplay.taperingDose = childelement.taperingDose;
                  objdisplay.detail = element.detail;
                  objdisplay.moduleName = element.moduleName;
                  // objdisplay.status = element.status;
                  objdisplay.displayStatus = element.orderStatus;

                  this.Orderchildlist.push(objdisplay);
                }
              }

              filter.perPage = 4;
              resolve(this.Orderchildlist);
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }

  private BindMasterData(invIds): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.labmoduleList ||
        current.labmoduleList.length == 0 ||
        !current.drugmoduleList ||
        current.drugmoduleList.length == 0 ||
        !current.ConsumablemoduleList ||
        current.ConsumablemoduleList.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getInvestigationList("id in( " + invIds + ")", ""),
          this.sharedservice.getDrugList("", "displayName,id,code"),
          this.sharedservice.getConsumableFilterList(
            "(itemtype eq 'MEDICALCONSUMABLES' or itemtype eq 'SURGICALCONSUMABLES')",
            ""
          ),
        ]).then(function (response: any) {
          current.labmoduleList = response[0].value;
          current.drugmoduleList = response[1].value;
          current.ConsumablemoduleList = response[2].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  onItemSelect(row: OrdermasterModel) {
    console.log(row);
    this.onOrderSelect.emit(row);
  }
}

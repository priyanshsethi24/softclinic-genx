import { Component, Input, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, LabordersModel, OrderdetailModel, ResourceTranslationService, TableActionColumn, TableComponent } from 'pck-general-components';
import { displayGridData } from '../../../../models/ordermaster-model';
import { DoctorfavouriteModel } from '../../../../models/doctorfavourite-model';
import { SharedService } from '../../../../services/shared.service';
import { MedicationdetailsModel } from '../../../../models/medicationdetails-model';
import { ConsumableOrderModel } from '../../../../models/consumable-order-model';
@Component({
  selector: 'cpoe-patient-order-history-table',
  templateUrl: './patient-order-history-table.component.html',
  styleUrls: ['./patient-order-history-table.component.scss']
})
export class PatientOrderHistoryTableComponent implements OnInit {
  @Input() visitNumberRecord = [];
  @Input() module = [];
  @Input() historyfilterData: displayGridData[] = [];
  @Input() moduleNameList: [];
  @Input() inputModuleName: string = "";
  maxTableHeight: string = "";
  medicationItem;
  labItem;
  radiologyItem;
  consItem;
  testPrice: number = 0;
  serviceId: any;
  onlyDrugs: displayGridData[] = [];
  initialized = false;
  @ViewChild('listTable', { static: true }) public tableComponent: TableComponent;

  constructor(
    public translationService: ResourceTranslationService,
    public common: CommonMethod,
    private sharedservice: SharedService
  ) { }

  ngOnInit() {
    console.log(this.onlyDrugs);
    this.maxTableHeight = "420px";
    if(!this.initialized) {
      console.log("Initial data preparation");
      this.prepareDataSourceChange();
      this.initialized = true;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if(changes['historyfilterData']) {
      this.prepareDataSourceChange();
    }
  }

  private prepareDataSourceChange() {
    this.tableComponent.bind((filter) =>
      new Promise((resolve, reject) => {
        console.log("historyFileData", this.historyfilterData);
        this.onlyDrugs = [];
        this.historyfilterData.sort((a, b) => b.reqdate - a.reqdate);
        this.historyfilterData.forEach(element => {

          if (element.mainmoduleName == 'laboratory' && this.inputModuleName == 'other order') {
            if(this.onlyDrugs && this.onlyDrugs.length > 0) {
              if(element.moduleName) {
                const found = this.onlyDrugs.find(x => x.moduleName == element.moduleName);
                if(!found) {
                  this.onlyDrugs.push(element);
                }
              }
            }
            else {
              this.onlyDrugs.push(element);
            }
            // this.onlyDrugs.push(element);
          }
          if(element.mainmoduleName == 'Drugs' && this.inputModuleName == 'medication order') {
            /*   if(this.onlyDrugs && this.onlyDrugs.length > 0) {
                if(element.sigText) {
                  const found = this.onlyDrugs.find(x => x.sigText == element.sigText);
                  //  if(!found) {
                  this.onlyDrugs.push(element);
                  //  }
                }
              }
              else { */
            this.onlyDrugs.push(element);
            /*   } */
            // this.onlyDrugs.push(element);
          }
        });
        resolve(this.onlyDrugs)
      })
    );
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "reorder",
      title: "Reorder",
      click: (row: any) => {
        this.saveQuickOrderNew(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if(row.mainmoduleName == "otherServices") {
          return false;
        }
        else {
          return true;
        }
      },
    },
    {
      icon: "delete",
      title: "Discontinue",
      click: (row: any) => {
        //this.deleteItem(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      }
    }
  ];


  async saveQuickOrderNew(item) {
    setTimeout(async () => {
      let orderdetailModel = {} as OrderdetailModel;
      this.testPrice = 0;
      orderdetailModel.moduleName = item.mainmoduleName;
      orderdetailModel.moduleId = item.moduleId;
      orderdetailModel.otherDetail = item.otherDetail;
      if(item.mainmoduleName == "Drugs" || item.mainmoduleName == "IV Fluids") {
        await this.bindMedicationPrice(item.moduleId);//.then(() => {
        let medicationordermodel = {} as MedicationdetailsModel;
        medicationordermodel = JSON.parse(orderdetailModel.otherDetail);
        console.log(medicationordermodel);
        medicationordermodel.unitPrice = this.testPrice;
        medicationordermodel.amount = medicationordermodel.totalQuantity * medicationordermodel.unitPrice;
        orderdetailModel.otherDetail = JSON.stringify(medicationordermodel);
        this.sharedservice.orderDetailSave.next(orderdetailModel);
      }
      else if(item.mainmoduleName == "Consumable") {
        await this.bindConsumablePrice(item.moduleId);//.then(() => {
        var consumableOrderModel = new ConsumableOrderModel();
        consumableOrderModel = JSON.parse(orderdetailModel.otherDetail);
        consumableOrderModel.unitPrice = this.testPrice;
        consumableOrderModel.amountPrice = consumableOrderModel.requiredQuantity * consumableOrderModel.unitPrice;
        orderdetailModel.otherDetail = JSON.stringify(consumableOrderModel);
        this.sharedservice.orderDetailSave.next(orderdetailModel);
      }
      else if(item.mainmoduleName == "laboratory") {
        await this.bindServicePrice(item.moduleId);//.then(() => {
        var labordersModel = new LabordersModel();
        labordersModel = JSON.parse(orderdetailModel.otherDetail);
        labordersModel.testPrice = this.testPrice;
        labordersModel.totalPrice = labordersModel.quantity * labordersModel.testPrice;
        orderdetailModel.otherDetail = JSON.stringify(labordersModel);
        this.sharedservice.orderDetailSave.next(orderdetailModel);
      }
    }, 500);
  }

  bindMedicationPrice(event): Promise<void> {
    return new Promise((resolve => {
      this.sharedservice.getItem(event).then((itemres => {
        if (itemres != null && itemres["itemfacility"].length > 0) {
          this.testPrice = itemres["itemfacility"][0].sellingPrice;
          resolve();
        }
        else {
          resolve();
        }
      }));
    }));
  }
  bindConsumablePrice(event): Promise<void> {
    return new Promise((resolve => {
      this.sharedservice.getItem(event).then((itemres => {
        if (itemres != null && itemres["itemfacility"].length > 0) {
          this.testPrice = itemres["itemfacility"][0].sellingPrice;
          resolve();
        }
        else {
          resolve();
        }
      }));
    }));
  }
  bindServicePrice(event): Promise<void> {
    return new Promise((resolve => {
      this.sharedservice.getinvestigation(event).then((res => {
        this.serviceId = res.serviceCode;
        this.sharedservice.getService(this.serviceId).then((serviceResponse) => {
          if(serviceResponse != null && serviceResponse["serviceTariff"] != null) {
            this.testPrice = serviceResponse['serviceTariff'].standardTariff;
            resolve();
          }
          else {
            resolve();
          }
        });
      }));
    }));
  }

}

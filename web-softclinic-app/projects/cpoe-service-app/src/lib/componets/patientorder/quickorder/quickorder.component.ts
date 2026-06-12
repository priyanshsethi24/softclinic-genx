import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { CommonDropdownModel, CommonMethod, Filter, LabordersModel, OrderdetailModel, OrdermasterModel, ResourceTranslationService } from 'pck-general-components';
import { ConsumableOrderModel } from '../../../models/consumable-order-model';
import { DoctorfavouriteModel } from '../../../models/doctorfavourite-model';
import { MedicationdetailsModel } from '../../../models/medicationdetails-model';
import { DoctorfavouriteService } from '../../../services/doctorfavourite-service';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'cpoe-quickorder',
  templateUrl: './quickorder.component.html',
  styleUrls: ['./quickorder.component.scss']
})
export class QuickorderComponent implements OnInit, OnChanges {
  // @Output() onCancelFreetext = new EventEmitter<any>();
  // @Output() onUpdateFreetext = new EventEmitter<any>();
  @Input() labmoduleList: any;
  @Input() drugmoduleList: any;
  @Input() ConsumablemoduleList: any;
  @Input() medDisable: boolean;
  @Input() orderDisable: boolean;
  @Input() moduleName: string;
  @Input() doctorId: string;
  doctorfavouriteModel: DoctorfavouriteModel[] = [];
  data: OrdermasterModel = new OrdermasterModel();
  @Output() onQuickSaveRecord = new EventEmitter<any>();

  labData: any = [];
  medicationData: any = [];
  radiologyData: CommonDropdownModel[] = [];
  consumData: CommonDropdownModel[] = [];

  step = 0;
  medicationItem;
  labItem;
  radiologyItem;
  consItem;
  testPrice: number = 0;
  serviceId: any;
  Templates: string;
  TemplatesLable: string;
  MedicationLable: string;

  page: number = 1;
  totalcount: number;
  perpage: number = 20;
  tolength: number;
  LaboratoryLable: string;
  defaultTab: string;


  constructor(public doctorfavouriteService: DoctorfavouriteService,
    public translationService: ResourceTranslationService,
    private sharedservice: SharedService,
    public common: CommonMethod,
  ) { }

  ngOnInit() {
    this.TemplatesLable = this.translationService.translate("PatientOrder.Templates");
    this.MedicationLable = this.translationService.translate("PatientOrder.Medication");
    this.LaboratoryLable = this.translationService.translate("PatientOrder.Laboratory");

    const userId = this.common.getTokenValue("UserId");

    this.sharedservice.getUser(userId).then((res) => {

      if(this.moduleName === 'medication order') {
        this.defaultTab = res.defaultMedicationTab.toLowerCase();
      }

      if(this.moduleName === 'other order') {
        this.defaultTab = res.defaultTestTab.toLowerCase();
      }
      if(this.defaultTab === "template") {
        this.step = 1;
      } else {
        this.step = 0;
      }

    })

  }

  /*---------- Deeshit --- Onscroll Feature ---- */
  getQuickData(moduleids: any, response: any, modulename: string, totalcount: number, ppage: number) {
    this.totalcount = totalcount;
    if(ppage == 1) {
      this.medicationData = [];
      this.labData = [];
    }
    this.BindMedicationData(moduleids).then(() => {

      if(modulename == 'medication order') {
        for(let i = 0; i < response['body'].length; i++) {
          const drugName = this.drugmoduleList.find(
            (x) => x.id === response['body'][i]['moduleId']
          );
          if(drugName) {
            response['body'][i]['name'] = drugName.name + " ( " + response['body'][i]['itemRemarks'] + " ) ";
          }
          console.log(response['body'][i])
          this.medicationData.push(response['body'][i]);
        }
      }
      if(modulename == 'other order') {
        for(let n = 0; n < response['body'].length; n++) {
          if (response['body'][n]['moduleName'].toLowerCase() == "laboratory") {
            const labName = this.labmoduleList.find(
              (x) => x.id === response['body'][n]['moduleId']
            );
            if(labName) {
              response['body'][n]['name'] = labName.name;
            }
            this.labData.push(response['body'][n]);
          } else if (response['body'][n]['moduleName'].toLowerCase() == "consumable") {
            const consumableName = this.ConsumablemoduleList.find(
              (x) => x.id === response['body'][n]['moduleId']
            );
            if(consumableName) {
              response['body'][n]['name'] = consumableName.displayName;
            }
            this.labData.push(response['body'][n]);
          }
        }
      }
      this.page = this.page + 1;
    });
  }
  private BindMedicationData(moduleIds: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getDrugList("id in(" + moduleIds + ")", "id,name,displayName"),
        this.sharedservice.getInvestigationList("id in( " + moduleIds + ")", ""),
        this.sharedservice.getConsumableFilterList("(itemtype eq 'MEDICALCONSUMABLES' or itemtype eq 'SURGICALCONSUMABLES')", "")
      ]).then(function (response: any) {
        current.drugmoduleList = response[0].value;
        current.labmoduleList = response[1].value;
        current.ConsumablemoduleList = response[2].value;
        resolve();
      });
    });
  }
  onScroll(event, type) {
    var filter = new Filter();
    filter.page = this.page;
    filter.perPage = this.perpage;
    if(type == 'medication') {
      this.tolength = this.medicationData.length
    } else if(type == 'other') {
      this.tolength = this.labData.length;
    }
    if(this.tolength != this.totalcount) {
      var offsetHeight = Math.round(window.devicePixelRatio * 100) < 100 ? event.target.offsetHeight + 200 : event.target.offsetHeight;
      if(offsetHeight + event.target.scrollTop >= event.target.scrollHeight) {
        this.doctorfavouriteService.getDoctorFavourites(filter, '', this.doctorId, this.moduleName).then((response: any) => {
          var totalCount = response.headers.get('totalcount');
          var moduleIds = response['body'] ? response['body'].map(x => x.moduleId) : [];

          this.getQuickData(moduleIds, response, this.moduleName, totalCount, 22)
          /*this.BindMedicationData(moduleIds).then(() => {
            for(let i = 0; i < response['body'].length; i++) {
              const drugName = this.drugmoduleList.find(
                (x) => x.id === response['body'][i]['moduleId']
              );
              if(drugName) {
                response['body'][i]['name'] = drugName.name + " ( " + response['body'][i]['itemRemarks'] + " ) ";
              }
              console.log(response['body'][i])
              this.medicationData.push(response['body'][i]);
            }
            this.page = this.page + 1;
          });*/
        });
      }
    }
  }
  /*----------------- end -------------------- */


  ngOnChanges(changes: SimpleChanges) {
    //this.bindQuickOrderData();
  }

  private BindInvestigationData(invIds: any, moduleIds: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getInvestigationList("id in( " + invIds + ")", ""),
        this.sharedservice.getDrugList("id in(" + moduleIds + ")", "id,name,displayName"),
        this.sharedservice.getConsumableFilterList("(itemtype eq 'MEDICALCONSUMABLES' or itemtype eq 'SURGICALCONSUMABLES')", "")
      ]).then(function (response: any) {
        current.labmoduleList = response[0].value;
        current.drugmoduleList = response[1].value;
        //  current.drugmoduleList = response[1].value.sort((a, b) => (a.displayName > b.displayName) ? 1 : (b.displayName > a.displayName) ? -1 : 0)
        current.ConsumablemoduleList = response[2].value;
        resolve();
      });
    });
  }

  bindQuickOrderData() {
    this.labData = [];
    this.medicationData = [];
    this.consumData = [];
    var invIds = this.doctorfavouriteModel.map(k => k.moduleId);
    var moduleIds = this.doctorfavouriteModel.map(k => k.moduleId);
    this.BindInvestigationData(invIds, moduleIds)
      .then(() => {
        this.medicationData = this.medicationData['body'];
        this.page = this.page + 1;
        for(let index = 0; index < this.doctorfavouriteModel.length; index++) {
          this.doctorfavouriteModel.sort((a, b) => (a.itemName > b.itemName) ? 1 : (b.itemName > a.itemName) ? -1 : 0)
          const element = this.doctorfavouriteModel[index];
          if (element.moduleName.toLowerCase() == "laboratory") {
            let labmodData = new CommonDropdownModel();
            if(this.labmoduleList.length > 0) {
              const labName = this.labmoduleList.find(
                (x) => x.id === element.moduleId
              );
              if(labName) {
                labmodData.name = labName.name;
              }
            }
            labmodData.id = element.moduleId;
            this.labData.push(labmodData);
          }
          else if (element.moduleName.toLowerCase() == "drugs" || element.moduleName.toLowerCase() == "iv fluids") {


            //console.log(this.medicationData)

            /*let medicatinomodData = new CommonDropdownModel();
            const drugName = this.drugmoduleList.find(
              (x) => x.id === element.moduleId
            );
            if(drugName) {
              medicatinomodData.name = drugName.name + " ( " + element.itemRemarks + " ) ";
            }
            medicatinomodData.id = element.moduleId;
            this.medicationData.push(medicatinomodData);*/
          }
          else if (element.moduleName.toLowerCase() == "consumable") {
            let consomodData = new CommonDropdownModel();
            const consumableName = this.ConsumablemoduleList.find(
              (x) => x.id === element.moduleId
            );
            if(consumableName) {
              consomodData.name = consumableName.displayName;
            }
            consomodData.id = element.moduleId;
            this.consumData.push(consomodData);
          }
        }
      })
  }

  public medicationClick(event: any, item) {
    event.preventDefault();
    console.log(item);
    this.medicationItem = item;
    this.saveQuickOrderNew(item, 'medication');
  }

  public labClick(event: any, item) {
    event.preventDefault();
    console.log(item);
    this.labItem = item;
    this.saveQuickOrderNew(item, 'lab');
  }

  public radiologyClick(event: any, item) {
    event.preventDefault();
    console.log(item);
    this.radiologyItem = item;
    this.saveQuickOrderNew(item, 'radiology');
  }

  public consClick(event: any, item) {
    event.preventDefault();
    console.log(item);
    this.consItem = item;
    this.saveQuickOrderNew(item, 'consume');
  }

  async saveQuickOrderNew(item, type = '') {
    setTimeout(async () => {
      if(type == 'medication') {
        var element = this.medicationData.find(x => x.id == item.id);
      } else if(type == 'lab') {
        var element = this.labData.find(x => x.id == item.id);
      }
      if(element) {
        let orderdetailModel = {} as OrderdetailModel;
        this.testPrice = 0;
        orderdetailModel.moduleName = element.moduleName;
        orderdetailModel.moduleId = element.moduleId;
        orderdetailModel.otherDetail = element.itemDetail;
        if(element.moduleName == "Drugs" || element.moduleName == "IV Fluids") {
          await this.bindMedicationPrice(element.moduleId);//.then(() => {
          let medicationordermodel = {} as MedicationdetailsModel;
          medicationordermodel = JSON.parse(orderdetailModel.otherDetail);
          if(medicationordermodel.MedicationName === null || medicationordermodel.MedicationName === undefined) {
            medicationordermodel.MedicationName = element.itemName;
          } else {
            medicationordermodel.MedicationName = medicationordermodel.MedicationName;
          }
          // var date = medicationordermodel.startDateAndTime = moment();
          var date = medicationordermodel.startDateAndTime = new Date();
          medicationordermodel.startDateAndTime = date;

          medicationordermodel.unitPrice = this.testPrice;
          medicationordermodel.amount = medicationordermodel.totalQuantity * medicationordermodel.unitPrice;
          orderdetailModel.otherDetail = JSON.stringify(medicationordermodel);
          this.onQuickSaveRecord.emit(orderdetailModel);
          //});
        }
        else if(element.moduleName == "Consumable") {
          await this.bindConsumablePrice(element.moduleId);//.then(() => {
          var consumableOrderModel = new ConsumableOrderModel();
          consumableOrderModel = JSON.parse(orderdetailModel.otherDetail);
          if(consumableOrderModel.ConsumableName === null || consumableOrderModel.ConsumableName === undefined) {
            consumableOrderModel.ConsumableName = element.itemName;
          } else {
            consumableOrderModel.ConsumableName = consumableOrderModel.ConsumableName;
          }
          consumableOrderModel.unitPrice = this.testPrice;
          consumableOrderModel.amountPrice = consumableOrderModel.requiredQuantity * consumableOrderModel.unitPrice;
          orderdetailModel.otherDetail = JSON.stringify(consumableOrderModel);
          this.onQuickSaveRecord.emit(orderdetailModel);
          // });
        }
        else if(element.moduleName == "laboratory") {
          await this.bindServicePrice(element.moduleId);//.then(() => {
          var labordersModel = new LabordersModel();
          labordersModel = JSON.parse(orderdetailModel.otherDetail);
          if(labordersModel.serviceName === null || labordersModel.serviceName === undefined) {
            labordersModel.serviceName = element.itemName;
          } else {
            labordersModel.serviceName = labordersModel.serviceName;
          }
          labordersModel.testPrice = this.testPrice;
          labordersModel.totalPrice = labordersModel.quantity * labordersModel.testPrice;
          orderdetailModel.otherDetail = JSON.stringify(labordersModel);
          this.onQuickSaveRecord.emit(orderdetailModel);
          //});
        }
      }
    }, 500);

  }

  saveQuickOrder(item) {
    for(let index = 0; index < this.doctorfavouriteModel.length; index++) {
      const element = this.doctorfavouriteModel[index];

      if(element.moduleId == item.id) {
        let orderdetailModel = {} as OrderdetailModel;
        orderdetailModel.moduleName = element.moduleName;
        orderdetailModel.moduleId = element.moduleId;
        orderdetailModel.otherDetail = element.itemDetail;

        // this.data.orderdetails.push(orderdetailModel);
        // this.data.orderdetails[0].moduleId = element.moduleId;
        // this.data.orderdetails[0].moduleName = element.moduleName;
        // this.data.orderdetails[0].orderId = undefined;
        // this.data.orderdetails[0].otherDetail = element.itemDetail;
        // this.data.doctorId = element.doctorId;
        // this.data.orderDate = new Date();
        // this.data.orderAmount = 0;
        // this.data.patientId = undefined;

        this.onQuickSaveRecord.emit(orderdetailModel);
        //this.data.orderTime = new time();  
      }
      // else if (element.moduleName.toLowerCase() == "drugs" || element.moduleName.toLowerCase() == "iv fluids") {
      //   let medicatinomodData = new CommonDropdownModel();
      //   const drugName = this.patientorderdetail.drugmoduleList.find(
      //     (x) => x.id === element.moduleId
      //   );
      //   if(drugName) {
      //     medicatinomodData.name = drugName.displayName;
      //   }
      //   medicatinomodData.id = element.moduleId;
      //   this.medicationData.push(medicatinomodData);
      // }
      // else if (element.moduleName.toLowerCase() == "consumable") {
      //   let consomodData = new CommonDropdownModel();
      //   const consumableName = this.patientorderdetail.ConsumablemoduleList.find(
      //     (x) => x.id === element.moduleId
      //   );
      //   if(consumableName) {
      //     consomodData.name = consumableName.displayName;
      //   }
      //   consomodData.id = element.moduleId;
      //   this.consumData.push(consomodData);
      // }
    }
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

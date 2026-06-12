import { Component, OnInit, Input, ViewChild, EventEmitter } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import {
  CommonDropdownModel,
  FormValidationService,
  ResourceTranslationService
} from "pck-general-components";
import { DrugModel } from '../../../models/drug-model';
import { DrugService } from '../../../services/drug-service';
import { RouteofAdministrationService } from '../../../services/routeofadministration-service';
import { DrugRouteofAdministrationModel } from '../../../models/drugrouteofadministrations-model';

var currentComponent = null;
@Component({
  selector: 'pharmacy-drug-routeofadministraion-detail',
  templateUrl: './drug-routeofadministraion-detail.component.html',
  styleUrls: ['./drug-routeofadministraion-detail.component.scss']
})
export class DrugRouteofadministraionDetailComponent implements OnInit {
  @Input() item: DrugModel;
  @Input() submitted: boolean;
  @Input() drguRoutOfAdministratorEvent: EventEmitter<any>;
  RoutOfAdministratorData: CommonDropdownModel[];

  title: string;
  toasttype: string = "toast-success";


  constructor(
    private RouteOfAdministrationService: RouteofAdministrationService,
    public translationService: ResourceTranslationService
  ) { }

  ngOnInit() {
    currentComponent = this;
    this.drguRoutOfAdministratorEvent.subscribe(this.drugDetailEvent);
    this.RouteOfAdministrationService.fetchOdata("", "").then((response: any) => {

      this.RoutOfAdministratorData = response.value;
      if(this.item.drugRouteofAdministrations != null && this.item.drugRouteofAdministrations != undefined && this.item.drugRouteofAdministrations.length > 0) {
        for(let index = 0; index < this.RoutOfAdministratorData.length; index++) {
          var newItem: any;
          newItem = this.RoutOfAdministratorData[index];
          newItem.Selected = this.item.drugRouteofAdministrations.filter(x => x.routeOfAdministrationCode == newItem.id).length > 0;
          newItem.Disable = this.item.drugRouteofAdministrations.filter(x => x.routeOfAdministrationCode == newItem.id).length <= 0;
        }
      } else {
        for(let index = 0; index < this.RoutOfAdministratorData.length; index++) {
          var newItem: any;
          newItem = this.RoutOfAdministratorData[index];
          newItem.Disable = true;
        }
        this.item.drugRouteofAdministrations = [];
      }
    });
  }
  onCheckedItem(checkedItem: any) {
    if(checkedItem.Selected) {
      if (this.item.drugRouteofAdministrations.filter(x => x.routeOfAdministrationCode == checkedItem.id).length <= 0) {
        var routOfAdminItem = new DrugRouteofAdministrationModel();
        routOfAdminItem.routeOfAdministrationCode = checkedItem.id;
        this.item.drugRouteofAdministrations.push(routOfAdminItem);
      }
    } else {
      var routOfAdminItem = this.item.drugRouteofAdministrations.filter(x => x.routeOfAdministrationCode == checkedItem.id)[0];
      var index = this.item.drugRouteofAdministrations.indexOf(routOfAdminItem);
      this.item.drugRouteofAdministrations.splice(index, 1);
    }
  }
  public drugDetailEvent(data: DrugRouteofAdministrationModel[]) {
    for(let index = 0; index < data.length; index++) {
      if (currentComponent.RoutOfAdministratorData != undefined && currentComponent.RoutOfAdministratorData != null)
        for(let index = 0; index < currentComponent.RoutOfAdministratorData.length; index++) {
          var newItem: any;
          newItem = currentComponent.RoutOfAdministratorData[index];
          newItem.Selected = data.filter(x => x.routeOfAdministrationCode == newItem.id).length > 0;
          newItem.Disable = data.filter(x => x.routeOfAdministrationCode == newItem.id).length <= 0;
          if(newItem.Selected) {
            if (currentComponent.item.drugRouteofAdministrations.filter(x => x.routeOfAdministrationCode == newItem.id).length <= 0) {
              var routOfAdminItem = new DrugRouteofAdministrationModel();
              routOfAdminItem.routeOfAdministrationCode = newItem.id;
              if (currentComponent.item.drugRouteofAdministrations == null || currentComponent.item.drugRouteofAdministrations == undefined)
                currentComponent.item.drugRouteofAdministrations = [];
              currentComponent.item.drugRouteofAdministrations.push(routOfAdminItem);
            }
          }
        }
    }
  }
}

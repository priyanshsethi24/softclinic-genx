import { Component, OnInit, Input } from "@angular/core";
import {
  CommonDropdownModel,
  ResourceTranslationService,
} from "pck-general-components";
import { DrugGenericModel } from '../../../models/druggeneric-model';
import { RouteofAdministrationService } from '../../../services/routeofadministration-service';
import { DrugGenericsRouteofaAministrationModel } from '../../../models/druggenericsrouteofaaministration-model';

@Component({
  selector: 'pharmacy-druggeneric-route-of-administration',
  templateUrl: './druggeneric-route-of-administration.component.html',
  styleUrls: ['./druggeneric-route-of-administration.component.scss']
})
export class DruggenericRouteOfAdministrationComponent implements OnInit {

  @Input() item: DrugGenericModel;
  @Input() submitted: boolean;
  RoutOfAdministratorData: CommonDropdownModel[];
  title: string;

  constructor(
    private RouteOfAdministrationService: RouteofAdministrationService,
    public translationService: ResourceTranslationService) { }

  ngOnInit() {
    this.RouteOfAdministrationService.fetchOdata("", "").then((response: any) => {

      this.RoutOfAdministratorData = response.value;
      if(this.item.drugGenericsRouteofaAministrations != null && this.item.drugGenericsRouteofaAministrations != undefined && this.item.drugGenericsRouteofaAministrations.length > 0) {
        for(let index = 0; index < this.RoutOfAdministratorData.length; index++) {
          var newItem: any;
          newItem = this.RoutOfAdministratorData[index];
          newItem.Selected = this.item.drugGenericsRouteofaAministrations.filter(x => x.routeOfAdministrationCode == newItem.id).length > 0;
        }
      } else {
        this.item.drugGenericsRouteofaAministrations = [];
      }
    });
  }
  onCheckedImte(checkedItem: any) {
    if(checkedItem.Selected) {
      if (this.item.drugGenericsRouteofaAministrations.filter(x => x.routeOfAdministrationCode == checkedItem.id).length <= 0) {
        var routOfAdminItem = new DrugGenericsRouteofaAministrationModel();
        routOfAdminItem.routeOfAdministrationCode = checkedItem.id;
        this.item.drugGenericsRouteofaAministrations.push(routOfAdminItem);
      }
    } else {
      var routOfAdminItem = this.item.drugGenericsRouteofaAministrations.filter(x => x.routeOfAdministrationCode == checkedItem.id)[0];
      var index = this.item.drugGenericsRouteofaAministrations.indexOf(routOfAdminItem);
      this.item.drugGenericsRouteofaAministrations.splice(index, 1);
    }
  }
}

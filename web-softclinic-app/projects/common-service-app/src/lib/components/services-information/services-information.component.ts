import { Component, OnInit, ViewChild, Inject } from "@angular/core";
import {
SCTableComponent,
DataSource,
TableColumn,
TableActionColumn,
CommonDropdownModel,
} from "pck-general-components";
import { Router } from "@angular/router";
import { ServicesInformationModel } from "../../models/services-information-model";
import { ServicesInformationService } from "../../services/services-information-service";
@Component({
  selector: "cmn-services-information",
  templateUrl: "./services-information.component.html",
  styleUrls: ["./services-information.component.scss"],
})
export class ServicesInformationComponent {
}

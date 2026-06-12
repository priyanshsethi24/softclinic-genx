import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import {
  CommonDropdownModel,
  InlineEditableTableComponent,
  TableComponent,
  CommonMethod,
} from "pck-general-components";
import { AppointmentdetailModel } from "../../../models/appointmentdetail-model";
import { PreviousAppointmentsModel } from "../../../models/previous-appointments-model";
import { AppointmentDetailService } from "../../../services/appointment-detail-service";
import { SharedService } from "../../../services/shared.service";

@Component({
  selector: "psa-previous-appointments",
  templateUrl: "./previous-appointments.component.html",
  styleUrls: ["./previous-appointments.component.scss"],
})
export class PreviousAppointmentsComponent implements OnInit, OnChanges {
  @ViewChild("previousAppointmentDetails", { static: true })
  public previousAppointmentList: InlineEditableTableComponent;
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;

  @Input() data: PreviousAppointmentsModel[] = [];
  @Input() tableListName: string = "Previous-Appointments-list";
  datasource = new MatTableDataSource<AppointmentdetailModel>([]);
  public DoctorData: CommonDropdownModel[] = [];
  ConsultantData: CommonDropdownModel[] = [];

  constructor(public common: CommonMethod) {}

  ngOnInit() {
    this.fetchData();
  }

  ngOnChanges(changes: SimpleChanges) {
    this.fetchData();
  }

  public fetchData() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          resolve(this.data);
        })
    );
    this.tableComponent.refresh();
  }

  getDoctorName(id: string) {
    return this.DoctorData.find((x) => x.name === id).name;
  }

  onFilterSelect(event) {}
}

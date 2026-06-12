import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { labResultinvestigation } from "../../models/lab-result-viewer-model";
import { FormControl, FormGroup } from "@angular/forms";
import { SharedService } from "../../services/shared.service";
import {
  CommonDropdownModel,
  CommonMethod,
  MatSelectComponent,
  TableComponent,
} from "pck-general-components";

@Component({
  selector: "cpoe-lab-result-viewer",
  templateUrl: "./lab-result-viewer.component.html",
  styleUrls: ["./lab-result-viewer.component.scss"],
})
export class LabResultViewerComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @ViewChild("visitType", { static: true })
  public visitTypeSelect: MatSelectComponent;
  @ViewChild("Duration", { static: true })
  public DurationSelect: MatSelectComponent;
  @Input() tableListName: string = "LabResultViewer-list";
  item: labResultinvestigation = new labResultinvestigation();
  VisitTypeData: CommonDropdownModel[];
  durationEnumData: CommonDropdownModel[];
  formGroup = new FormGroup({
    visitType: new FormControl(null),
    Duration: new FormControl(null),
  });
  constructor(
    private sharedService: SharedService,
    public commonmethod: CommonMethod
  ) {}

  ngOnInit(): void {
    this.sharedService
      .fetch_Enum_From_PatientService("ApplicableVisitType")
      .then((response: any) => {
        this.visitTypeSelect.setDataSource(response);
        this.visitTypeSelect.selected = response.find((a) => a.id == "ALL").id;
      });
    this.sharedService
      .fetch_Enum_From_CPOEService("Duration")
      .then((response: any) => {
        this.DurationSelect.setDataSource(response);
        this.DurationSelect.selected = response.find(
          (t) => t.id == "Last3months"
        ).id;
      });
  }

  visitTypeChangeHandler(event: any) {
    this.item.visitType = event;
  }

  durationTypeChangeHandler(event: any) {
    this.item.duration = event;
  }
}

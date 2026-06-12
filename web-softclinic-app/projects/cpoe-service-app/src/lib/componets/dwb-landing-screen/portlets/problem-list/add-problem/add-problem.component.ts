import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { DiagnosisproblemModel } from "../../../../../../lib/models/diagnosisproblem-model";
import {
  CommonDropdownModel,
  Filter,
  ResourceTranslationService,
} from "pck-general-components";
import { SharedService } from "../../../../../services/shared.service";
import { ProblemDetailRecordingTableComponent } from "../../../../diagnosisproblemrecording/problem-detail-recording-table/problem-detail-recording-table.component";
import { ProblemDetailRecordingComponent } from "../../../../diagnosisproblemrecording/problem-detail-recording/problem-detail-recording.component";
import { ProblemListComponent } from "../problem-list.component";
import { PatientConsultationSoapNotesService } from "../../../../../services/patient-consultation-soap-notes-service";

@Component({
  selector: "cpoe-add-problem",
  templateUrl: "./add-problem.component.html",
  styleUrls: ["./add-problem.component.scss"],
})
export class AddProblemComponent implements OnInit {
  @ViewChild("problemDetails", { static: false })
  public problemDetails: ProblemDetailRecordingComponent;

  @ViewChild("problemDetailRecordingTableComponent", { static: false })
  public problemDetailRecordingTableComponent: ProblemDetailRecordingTableComponent;
  @Input() hide: boolean;
  @Output() onCancelClick = new EventEmitter<any>();
  @Output() sendTemplateData = new EventEmitter();
  sections: any;
  @Input() patientId;
  @Input() visitnumid;
  @Input() visittypeid;
  @Input() Latestitem: any;
  problemEntry: string;
  problemList: string;
  pid: any;
  vnid: any;
  vtid: any;
  problemData: any;
  responseItem: any;
  modalReference: NgbModalRef;
  displayData: CommonDropdownModel[] = [];
  isViewEnable: boolean = false;
  item: DiagnosisproblemModel = new DiagnosisproblemModel();
  formGroup = new FormGroup({
    Display: new FormControl(null),
  });
  constructor(
    public translationService: ResourceTranslationService,
    public sharedservice: SharedService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService
  ) {}

  ngOnInit() {
    this.patientConsultationSoapNotesService.isViewEnableForVisit.subscribe(
      (value) => {
        this.isViewEnable = value;
        if (value === null) {
          this.isViewEnable = false;
        } else {
          this.isViewEnable = value;
        }
      }
    );
    this.problemEntry = this.translationService.translate(
      "ProblemList.ProblemEntry"
    );
    this.problemList = this.translationService.translate("DWB.ChiefComplaints");
    // this.pid = this.problemRecordingComponent.patientId;
    // this.vnid = this.problemRecordingComponent.visitNumberId;
    // this.vtid = this.problemRecordingComponent.visitTypeId;

    this.sharedservice
      .fetch_Enum_From_CPOEService("DisplayPattern")
      .then((response) => {
        this.displayData = response;
      });

    this.patientConsultationSoapNotesService.sectionDataSubject.subscribe(
      (value) => {
        this.sections = value;
      }
    );
    // this.sharedservice.getProblemPatientIdVisitNumber(filter, this.pid, this.vnid).then((response: any) => {
    //   this.problemData = response.body;
    //   this.responseItem = response;
    //   // this.problemDetailRecordingTableComponent.item = this.problemData;
    // });
  }
  onCloseClick(event) {
    this.hide = false;
    if (event && event.saveAndNext) {
      this.onCancelClick.emit({
        portletName: event.portletName,
        saveAndNext: true,
      });
    } else this.onCancelClick.emit("problems");
  }
  OnCancelClick(event) {
    this.modalReference.close();
  }
  onDisplaySelection() {}

  onSelectItemClick(item) {
    this.sendTemplateData.emit(item);
  }
}

import { SoapnotechiefcomplaintsService } from "./../../../../../../services/soapnotechiefcomplaints.service";
import { SoapNoteChiefComplaintsModel } from "./../../../../../../models/soapnotechiefcomplaints-model";
import {
  Component,
  OnInit,
  EventEmitter,
  Output,
  ViewChild,
  Input,
} from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { DomSanitizer } from "@angular/platform-browser";
import { ActivatedRoute, Router } from "@angular/router";
import momentImported from "moment";
import {
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
  CommonMethod,
  FormValidationService,
} from "pck-general-components";
import { ChiefComplaintsService } from "../../../../../../services/chief-complaints-service";
import { DatePipe } from "@angular/common";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../../../../utilities/swal-loader-utility";
import { SharedService } from "../../../../../../services/shared.service";

const moment = momentImported;
@Component({
  selector: "cpoe-soap-note-chief-complaints-list",
  templateUrl: "./soap-note-chief-complaints-list.component.html",
  styleUrls: ["./soap-note-chief-complaints-list.component.scss"],
})
export class SoapNoteChiefComplaintsListComponent implements OnInit {
  @Input() tableListName: string = "Soap-Note-Chief-Complaints-list";
  @ViewChild("PatientChiefComplaints", { static: true })
  public tableComponent: TableComponent;
  @Input() appointmentId: string;
  @Input() visitId: string;
  datasource = new MatTableDataSource<SoapNoteChiefComplaintsModel>([]);
  edit: string = "";
  @Input() item: SoapNoteChiefComplaintsModel[] = [];
  selectedCodeId: string = "";
  selectedNameId: string = "";
  @Input() patientId: string;
  appoinmentId: string = "";
  visitNumberId: string;
  doctorId: string;
  currentId: string;

  ChiefComplaintsData: any = [];

  allItem: SoapNoteChiefComplaintsModel = new SoapNoteChiefComplaintsModel();
  @Output() onchiefComplaintEdit = new EventEmitter<any>();

  appoinmentlist: CommonDropdownModel[] = [];
  durationData: CommonDropdownModel[] = [];
  patientlist: CommonDropdownModel[] = [];

  constructor(
    public translationService: ResourceTranslationService,
    public soapnotechiefcomplaintsService: SoapnotechiefcomplaintsService,
    private router: Router,
    private sanitizer: DomSanitizer,
    private chiefcomplaintservice: ChiefComplaintsService,
    private datepipe: DatePipe,
    private commonmethod: CommonMethod,
    private activatedRoute: ActivatedRoute,
    private formValidationService: FormValidationService,
    private sharedservice: SharedService
  ) {}

  ngOnInit() {
    this.activatedRoute.params.subscribe((params) => {
      var pid = params["patientId"];
      if (pid) {
        this.currentId = params["appId"];
      }
    });
    this.prepareDataSource();
  }
  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ChiefComplaintsData = [];
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          if (
            this.patientId != "00000000-0000-0000-0000-000000000000" &&
            this.patientId != undefined
          ) {
            /*if(this.appointmentId == "00000000-0000-0000-0000-000000000000") {
            this.activatedRoute.params.subscribe((params) => {
              var pid = params["patientId"];
              if(pid) {
                this.appoinmentId = params["appId"];
              }
            });
          }*/
            SwalLoaderUtility.showLoader();
            this.soapnotechiefcomplaintsService
              .getSoapNoteChiefComplains(
                filter,
                selectedId,
                this.appointmentId,
                this.patientId
              )
              .then((response: any) => {
                if (response.body.length > 0) {
                  //var ids = response.body ? response.body.map(k => k.chiefComplainId) : ["00000000-0000-0000-0000-000000000000"];
                  var ids = response.body.map((k) => k.chiefComplainId);
                  this.BindMasterData(ids).then(() => {
                    response.body.forEach(
                      (element: SoapNoteChiefComplaintsModel) => {
                        if (
                          element.chiefComplainId !=
                          "00000000-0000-0000-0000-000000000000"
                        )
                          var chief = this.appoinmentlist.find(
                            (x) => x.id == element.chiefComplainId
                          );
                        if (chief) {
                          element.displayName = chief.name;
                        }

                        element.soapNotesDate = this.datepipe.transform(
                          new Date(element.soapNotesDate),
                          this.commonmethod.datepipeFormat
                        );

                        element.onsetDurationName = this.durationData.find(
                          (f) => f.id == element.onsetDuration
                        )?.displayName;
                        if (element.onsetNumber == 0) {
                          element.onsetNumber = undefined;
                        }
                      }
                    );
                    // this.allItem = response.body;
                    //this.allItem = response.body;
                    // resolve(response);
                    this.ChiefComplaintsData = response;
                    resolve(response);
                    SwalLoaderUtility.hideLoader();
                  });
                } else {
                  resolve(response);
                  SwalLoaderUtility.hideLoader();
                }
              })
              .catch((reason) => {
                reject(reason);
                SwalLoaderUtility.hideLoader();
              });
          }
        })
    );
  }

  private BindMasterData(ids): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      SwalLoaderUtility.showLoader();
      Promise.all<CommonDropdownModel[]>([
        this.chiefcomplaintservice.fetchOdata("id in (" + ids + ")", "*"),
        this.sharedservice.getUOMList("uomTypeId eq 'DURATIONPERIOD'", ""),
      ])
        .then(function (response: any) {
          current.appoinmentlist = response[0].value;
          current.durationData = response[1].value;
          SwalLoaderUtility.hideLoader();
          resolve();
        })
        .catch((reason) => {
          reject(reason);
          SwalLoaderUtility.hideLoader();
        });
    });
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Common.Edit",
      //title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      title: "PointOfSale.Repeat",
      click: (row: any) => {
        this.redirectToRepeat(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      title: "Common.Remove",
      // title: this.translationService.translate("Common.Remove"),
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.status == "INACTIVE") {
          return false;
        } else {
          return true;
        }
      },
    },
  ];
  redirectToEdit(row: SoapNoteChiefComplaintsModel) {
    this.onchiefComplaintEdit.emit(row);
  }

  redirectToRepeat(row: SoapNoteChiefComplaintsModel) {
    row.id = undefined;
    row.code = "Auto generated";
    row.soapNotesDate = moment();
    row.appointmentId = this.currentId;
    row.visitNumberId = this.visitId;
    this.soapnotechiefcomplaintsService.create(row);
    this.formValidationService.showSuccessToast(
      this.translationService.translate("Common.SaveMsg")
    );
    this.tableComponent.refresh();
  }

  deleteItem(row: SoapNoteChiefComplaintsModel) {
    var confirmText = this.translationService.translate("Common.AreYouSure");
    Swal.fire({
      title: "Warning",
      text: confirmText,
      icon: "question",
      cancelButtonText: "<label>No</label>",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes Delete",
    }).then((result) => {
      if (result.value) {
        var id = row.id;
        this.soapnotechiefcomplaintsService.remove(id).then(() => {
          this.tableComponent.refresh();
        });
      }
    });
  }
}

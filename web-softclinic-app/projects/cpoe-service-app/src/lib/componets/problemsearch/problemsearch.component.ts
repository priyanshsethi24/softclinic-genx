import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { ChiefComplaintsModel } from "../../models/chief-complaints-model";
import { ChiefComplaintsService } from "../../services/chief-complaints-service";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "cpoe-problemsearch",
  templateUrl: "./problemsearch.component.html",
  styleUrls: ["./problemsearch.component.scss"],
})
export class ProblemsearchComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Output() onProblemSelect = new EventEmitter<any>();
  modalReference: NgbModalRef;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  terminology: string = "";
  speciality: string = "";
  terminologylist: CommonDropdownModel[] = [];
  specialitylist: CommonDropdownModel[] = [];
  @Input() tableListName: string = "Chief-Complaints-list";
  constructor(
    public common: CommonMethod,
    public translationService: ResourceTranslationService,
    private chiefcomplaintservice: ChiefComplaintsService,
    public sharedservice: SharedService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }
  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.chiefcomplaintservice
            .getAllChiefcomplaintsmaster(
              filter,
              selectedId,
              this.terminology,
              this.speciality
            )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: ChiefComplaintsModel) => {
                    const termino = this.terminologylist.find(
                      (x) => x.id === element.terminology
                    );
                    if (termino) {
                      element.terminology = termino.displayName;
                    }

                    const speciality = this.specialitylist.find(
                      (x) => x.id === element.speciality
                    );
                    if (speciality) {
                      element.speciality = speciality.displayName;
                    }
                  });
                  resolve(response);
                })
                .catch((reason) => {
                  reject(reason);
                });
            });
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        current.terminologylist ||
        current.terminologylist.length == 0 ||
        current.specialitylist ||
        current.specialitylist.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getTerminologyNamespce("", ""),
          this.sharedservice.getspecialitylist("", ""),
        ]).then(function (response: any) {
          current.terminologylist = response[0].value;
          current.specialitylist = response[1].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
  onItemSelect(row: any) {
    this.onProblemSelect.emit(row);
  }
  modalClose(content, action) {
    this.modalReference.close(content);
  }

  CallBackOnCancel(event) {
    this.modalReference.close();
  }

  CallBackOnSubmit(event) {
    this.onProblemSelect.emit(event);
    this.modalReference.close();
  }
  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }

    if (event.columnName === "terminology") {
      if (selectedColumn) this.terminology = selectedColumn.id;
      else this.terminology = "";
    }

    if (event.columnName === "speciality") {
      if (selectedColumn) this.speciality = selectedColumn.id;
      else this.speciality = "";
    }

    if (event.columnName === "terminologyCode") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }
}

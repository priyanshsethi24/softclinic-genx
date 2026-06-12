import { DatePipe } from "@angular/common";
import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  MatSelectComponent,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import {
  ProcurementTaxModel,
  SearchModel,
} from "../../models/procurement-tax-model";
import { ProcurementTaxService } from "../../services/procurement-tax-service";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "invt-procurement-tax-list",
  templateUrl: "./procurement-tax-list.component.html",
  styleUrls: ["./procurement-tax-list.component.css"],
})
export class ProcurementTaxListComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Procurement-Tax-list";

  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("hospital") public hospitalComponent: MatSelectComponent;

  modalReference: NgbModalRef;
  item: ProcurementTaxModel;
  facilityData: any = [];
  itemSearch: SearchModel = new SearchModel();
  applicableData: any;
  configurableData: any;
  userId: any;
  taxData: any;

  fid: string;
  aid: string;
  tid: string;
  sid: string;
  formGroup = new FormGroup({
    facilityId: new FormControl(null),
    applicableTo: new FormControl(null),
    taxStructureId: new FormControl(null),
    status: new FormControl(null),
  });

  constructor(
    public commonmethod: CommonMethod,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    private datePipe: DatePipe,
    private procurementTaxService: ProcurementTaxService
  ) { }

  async ngOnInit() {
    if (!this.item) {
      this.item = new ProcurementTaxModel();
    }

    this.userId = this.commonmethod.getTokenValue("UserId");
    if (this.userId) {
      const response = await this.sharedService.getSystemSetting(this.userId);

      if (response) {
        this.itemSearch.facilityId = response.facilityId;
      }
    }
    this.prepareDataSource();
    this.BindMasterData();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  create() {
    this.item = new ProcurementTaxModel();
    this.Modalpopup();
  }

  redirectToEdit(row: ProcurementTaxModel) {
    this.item.id = row.id;
    this.Modalpopup();
  }

  Modalpopup() {
    this.modalReference = this.commonmethod.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  OnModalContentClose() {
    this.modalReference.close();
    this.tableComponent.refresh();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = "";
          this.procurementTaxService
            .getAllData(filter, this.fid, this.aid, this.tid, this.sid)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: ProcurementTaxModel) => {
                    /*if(element.preparedBy) {
                    var uname = this.UserData.find(x => x.id === element.preparedBy)?.name;
                    element.preparedByName = uname;
                  }*/
                    const facDat = this.facilityData.find(
                      (x) => x.id === element.facilityId
                    );
                    if (facDat) {
                      element.facilityName = facDat.displayName;
                    }

                    const appTo = this.applicableData.find(
                      (x) => x.id === element.applicableTo
                    );
                    if (appTo) {
                      element.applicableToName = appTo.displayName;
                    }

                    const configTy = this.configurableData.find(
                      (x) => x.id === element.status
                    );
                    if (configTy) {
                      element.statusName = configTy.displayName;
                    }

                    const TAXDT = this.taxData.find(
                      (x) => x.id === element.taxStructureId
                    );
                    if (TAXDT) {
                      element.taxStructureName = TAXDT.displayName;
                    }
                    if (element.toDate == "0001-01-01T00:00:00") {
                      element.toDateShow = "";
                    } else {
                      element.toDateShow = this.datePipe.transform(
                        new Date(element.toDate),
                        this.commonmethod.dateTimepipeFormat
                      );
                    }

                    element.fromDateShow = this.datePipe.transform(
                      new Date(element.fromDate),
                      this.commonmethod.dateTimepipeFormat
                    );
                  });
                  resolve(response);
                })
                .catch((reason) => {
                  reject(reason);
                });
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getFacilityList("", ""),
        this.sharedService.fetch_Enum_From_item("ApplicableForItem"),
        this.sharedService.fetch_Enum_From_stockIssueMethod(
          "ConfigurationStatus"
        ),
        this.sharedService.gettaxs("", ""),
      ]).then(function (response: any) {
        current.hospitalComponent.setDataSource(response[0].value);
        current.facilityData = response[0].value;
        current.applicableData = response[1];
        current.configurableData = response[2];
        current.taxData = response[3].value;
        resolve();
      });
    });
  }

  searchTax(event) {
    this.fid = event.facilityId;
    this.aid = event.applicableTo;
    this.tid = event.taxStructureId;
    this.sid = event.status;
    this.tableComponent.refresh();
  }

  clearAll() {
    this.itemSearch = new SearchModel();
    this.fid = "";
    this.aid = "";
    this.tid = "";
    this.aid = "";
    this.tableComponent.refresh();
  }

  onFacilitySelection(event) {
    this.itemSearch.facilityId = event;
  }

  onApplicableChange(event) {
    this.itemSearch.applicableTo = event;
  }

  onTaxChange(event) {
    this.itemSearch.taxStructureId = event;
  }

  selectCondition(event) {
    this.itemSearch.status = event;
  }

  @HostListener('document:keydown.alt.shift.a', ['$event'])
  handleAddShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.create();
  }

  @HostListener('document:keydown.alt.shift.c', ['$event'])
  handleClearShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.clearAll();
  }

  @HostListener('document:keydown.alt.shift.s', ['$event'])
  handleSearchShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.searchTax(this.itemSearch);
  }
}

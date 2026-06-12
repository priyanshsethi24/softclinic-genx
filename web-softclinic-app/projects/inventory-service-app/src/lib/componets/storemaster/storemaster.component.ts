import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
  TableActionColumn,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { StoremasterService } from "../../services/storemaster.service";
import { StoremasterModel } from "../../models/storemaster-model.model";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "invt-storemaster",
  templateUrl: "./storemaster.component.html",
  styleUrls: ["./storemaster.component.css"],
})
export class StoremasterComponent implements OnInit {
  @Input() tableListName: string = "Storemaster-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  modalReference: NgbModalRef;
  selectedFacilityId: string = "";
  item: StoremasterModel;
  facilityname: CommonDropdownModel[] = [];
  Parentdata: CommonDropdownModel[] = [];
  LocationTypedata: CommonDropdownModel[] = [];

  datasource = new MatTableDataSource<StoremasterModel>([]);

  constructor(
    private router: Router,
    public storemasterService: StoremasterService,
    public translationService: ResourceTranslationService,
    private commonmethod: CommonMethod,
    private sharedService: SharedService
  ) {}

  ngOnInit() {
    if (!this.item) {
      this.item = new StoremasterModel();
    }
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedFacilityId;
          this.storemasterService
            .getStoreMasters(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: StoremasterModel) => {
                    const parentName = this.Parentdata.find(
                      (x) => x.id === element.parentStoreId
                    );
                    if (parentName) {
                      element.parentName = parentName.displayName;
                    }
                    const facilityname = this.facilityname.find(
                      (x) => x.id === element.facilityId
                    );
                    if (facilityname) {
                      element.facilityname = facilityname.displayName;
                    }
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
      if (!current.facilityname || current.facilityname.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedService.fetchOdata("", ""),
          this.sharedService.getFacilityList("", ""),
        ]).then(function (response: any) {
          current.Parentdata = response[0].value;
          current.facilityname = response[1].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (selectedColumn) this.selectedFacilityId = selectedColumn.id;
    else this.selectedFacilityId = "";
    this.tableComponent.refresh();
  }

  create() {
    this.item = new StoremasterModel();
    this.Modalpopup();
  }

  public infodetailColumns: TableColumn[] = [];
  public actionColumns: TableActionColumn[] = [
    {
      icon: "visibility",
      title: "Common.View",
      click: (row: any) => {
        // this.redirectToView(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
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
    {
      icon: "delete",
      title: "Common.Delete",
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
  ];

  redirectToEdit(row: StoremasterModel) {
    this.item.id = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.storemasterService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
  OnModalContentClose() {
    this.modalReference.close("modalsection");
    this.tableComponent.refresh();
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
      () => {},
      (resolve) => {}
    );
  }

  @HostListener('document:keydown.alt.shift.a', ['$event'])
  handleAddShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.create();
  }
}

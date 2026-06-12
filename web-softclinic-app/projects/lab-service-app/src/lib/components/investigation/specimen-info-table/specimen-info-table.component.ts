import {
  Component,
  OnInit,
  Output,
  Input,
  EventEmitter,
  ViewChild,
  SimpleChanges,
  OnChanges,
} from "@angular/core";
import { SpecimenInfoModel } from "../../../models/specimen-info-model";
import {
  TableComponent,
  TableActionColumn,
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { InvestigationService } from "../../../services/investigation-service";
import { ContainerTypeService } from "../../../services/container-type-service";
import { SpecimenService } from "../../../services/specimen-service";
import { SharedService } from "../../../services/shared.service";

@Component({
  selector: "lab-specimen-info-table",
  templateUrl: "./specimen-info-table.component.html",
  styleUrls: ["./specimen-info-table.component.scss"],
})
export class SpecimenInfoTableComponent implements OnInit {
  @Input() item: SpecimenInfoModel[];
  @Output() onSpecimenEdit = new EventEmitter<any>();
  containerTypeData: any = [];
  UomData: any = [];
  UomData1: any = [];
  SampleTypeData: any = [];
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() tableListName: string = "Specimen-Info-list";
  edit: string = "";
  constructor(
    private InvestigationService: InvestigationService,
    private containerTypeService: ContainerTypeService,
    private specimenService: SpecimenService,
    private sharedService: SharedService,
    public common: CommonMethod,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  refreshItem() {
    this.tableComponent.refresh();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Common.Edit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      // title: "Delete",
      title: "Common.Delete",
      // title: this.delete = this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  redirectToEdit(row: SpecimenInfoModel) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.onSpecimenEdit.emit(row);
  }

  deleteItem(row: SpecimenInfoModel) {
    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);
    this.tableComponent.refresh();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.BindMasterData()
            .then(() => {
              this.item.forEach((element: SpecimenInfoModel) => {
                const containerType = this.containerTypeData.find(
                  (x) => x.id === element.containerType
                );

                if (containerType) {
                  element.containerTypeName = containerType.displayName;
                }

                const volumeUom = this.UomData.find(
                  (x) => x.id === element.volumeUom
                );

                if (volumeUom) {
                  element.volumeUomName = volumeUom.displayName;
                }
                const minimumVolumeUom = this.UomData1.find(
                  (x) => x.id === element.minimumVolumeUom
                );

                if (minimumVolumeUom) {
                  element.minimumVolumeUomName = minimumVolumeUom.displayName;
                }
                const sampleType = this.SampleTypeData.find(
                  (x) => x.id === element.sampleType
                );

                if (sampleType) {
                  element.sampleTypeName = sampleType.displayName;
                }
              });
              resolve(this.item);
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
      if (
        !current.containerTypeData ||
        current.containerTypeData.length == 0 ||
        !current.UomData ||
        current.UomData.length == 0 ||
        !current.UomData1 ||
        current.UomData1.length == 0 ||
        !current.SampleTypeData ||
        current.SampleTypeData.length == 0
      ) {
        Promise.all<any>([
          this.containerTypeService.fetchOdata("", ""),
          this.sharedService.getPreparationTimeUOMList(
            "uomTypeId eq 'INVENTORYUOM'",
            ""
          ),
          this.specimenService.fetchOdata("", ""),
        ]).then(function (response: any) {
          console.log("psrdata", response);
          current.containerTypeData = response[0].value;
          current.UomData = response[1].value;
          current.UomData1 = response[1].value;
          current.SampleTypeData = response[2].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}

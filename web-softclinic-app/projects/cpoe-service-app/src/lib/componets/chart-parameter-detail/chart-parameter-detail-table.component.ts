import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import {
  CommonDropdownModel,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { ChartParameterDetailModel } from "../../models/chart-parameter-detail-model";
import { SharedService } from "../../services/shared.service";
import { VitalSignChartConfigurationService } from "../../services/vital-sign-chart-configuration-service";

@Component({
  selector: "cpoe-chart-parameter-detail-table",
  templateUrl: "./chart-parameter-detail-table.component.html",
  styleUrls: ["./chart-parameter-detail-table.component.scss"],
})
export class ChartParameterDetailTableComponent implements OnInit {
  @Input() item: ChartParameterDetailModel[];
  @Input() tableListName: string = "Chart-Parameter-Detail-list";
  @Output() onChartParameterEdit = new EventEmitter<any>();
  vitalSignParameterNameData: CommonDropdownModel[] = [];
  vitalSignChartSectionData: CommonDropdownModel[] = [];
  vitalSignPositionsnData: CommonDropdownModel[] = [];
  vitalMeasurementSiteData: CommonDropdownModel[] = [];
  vitalSourceData: CommonDropdownModel[] = [];
  vitalRhythmData: CommonDropdownModel[] = [];
  vitalVolumeData: CommonDropdownModel[] = [];
  vitalOxygenSourceData: CommonDropdownModel[] = [];
  vitalOxygenFlowRateData: CommonDropdownModel[] = [];
  vitalCharacterData: CommonDropdownModel[] = [];

  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;

  edit: string = "";
  delete: string = "";

  constructor(
    private sharedService: SharedService,
    private vitalSignChartConfigurationService: VitalSignChartConfigurationService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.BindMasterData()
            .then(() => {
              this.item.forEach((element: ChartParameterDetailModel) => {
                const vitalSignParameterNameData =
                  this.vitalSignParameterNameData.find(
                    (x) => x.id === element.vitalSignParameterId
                  );

                if (vitalSignParameterNameData) {
                  element.vitalSignParameterName =
                    vitalSignParameterNameData.displayName;
                }

                const vitalSignChartSectionData =
                  this.vitalSignChartSectionData.find(
                    (x) => x.id === element.vitalSignChartSectionId
                  );

                if (vitalSignChartSectionData) {
                  element.vitalSignChartSectionName =
                    vitalSignChartSectionData.displayName;
                } else {
                  element.vitalSignChartSectionName = "";
                }

                if (element.positions) {
                  element.positionsName = JSON.parse(element.positions).map(
                    (x) => x.displayName
                  );
                }
                if (element.measurementSite) {
                  element.measurementSiteName = JSON.parse(
                    element.measurementSite
                  ).map((x) => x.displayName);
                }
                if (element.source) {
                  element.sourceName = JSON.parse(element.source).map(
                    (x) => x.displayName
                  );
                }
                if (element.rhythm) {
                  element.rhythmName = JSON.parse(element.rhythm).map(
                    (x) => x.displayName
                  );
                }
                if (element.volume) {
                  element.volumeName = JSON.parse(element.volume).map(
                    (x) => x.displayName
                  );
                }
                if (element.character) {
                  element.characterName = JSON.parse(element.character).map(
                    (x) => x.displayName
                  );
                }
                if (element.oxygenSource) {
                  element.oxygenSourceName = JSON.parse(
                    element.oxygenSource
                  ).map((x) => x.displayName);
                }
                if (element.oxygenFlowRate) {
                  element.oxygenFlowRateName = JSON.parse(
                    element.oxygenFlowRate
                  ).map((x) => x.displayName);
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
        !current.vitalSignParameterNameData ||
        current.vitalSignParameterNameData.length == 0 ||
        !current.vitalSignChartSectionData ||
        current.vitalSignChartSectionData.length == 0 ||
        !current.vitalSignPositionsnData ||
        current.vitalSignPositionsnData.length == 0
      ) {
        Promise.all<any>([
          this.sharedService.fetchOdataParameterName("", ""),
          this.sharedService.fetchOdataChartSection("", ""),
          this.vitalSignChartConfigurationService.fetch_Enum(
            "VitalSignPosition"
          ),
          this.vitalSignChartConfigurationService.fetch_Enum(
            "VitalSingMeasurementSite"
          ),
          this.vitalSignChartConfigurationService.fetch_Enum("VitalSignSource"),
          this.vitalSignChartConfigurationService.fetch_Enum("VitalSignRhythm"),
          this.vitalSignChartConfigurationService.fetch_Enum("VitalSignVolume"),
          this.vitalSignChartConfigurationService.fetch_Enum(
            "VitalSignOxygenSource"
          ),
          this.vitalSignChartConfigurationService.fetch_Enum(
            "VitalSignFlowRate"
          ),
          this.vitalSignChartConfigurationService.fetch_Enum(
            "VitalSigncharacter"
          ),
        ]).then(function (response: any) {
          current.vitalSignParameterNameData = response[0].value;
          current.vitalSignChartSectionData = response[1].value;
          current.vitalSignPositionsnData = response[2];
          current.vitalMeasurementSiteData = response[3];
          current.vitalSourceData = response[4];
          current.vitalRhythmData = response[5];
          current.vitalVolumeData = response[5];
          current.vitalOxygenSourceData = response[5];
          current.vitalOxygenFlowRateData = response[5];
          current.vitalCharacterData = response[5];
          resolve();
        });
      } else {
        resolve();
      }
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
      icon: "delete",
      title: "Common.Remove",
      // title: this.delete = this.translationService.translate("Common.Remove"),
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  redirectToEdit(row: ChartParameterDetailModel) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    if (
      this.item.find((x) => x == row).positions &&
      this.isJson(this.item.find((x) => x == row).positions)
    ) {
      this.item.find((x) => x == row).positions = JSON.parse(
        this.item.find((x) => x == row).positions
      );
    }
    if (
      this.item.find((x) => x == row).measurementSite &&
      this.isJson(this.item.find((x) => x == row).measurementSite)
    )
      this.item.find((x) => x == row).measurementSite = JSON.parse(
        this.item.find((x) => x == row).measurementSite
      );

    if (
      this.item.find((x) => x == row).source &&
      this.isJson(this.item.find((x) => x == row).source)
    )
      this.item.find((x) => x == row).source = JSON.parse(
        this.item.find((x) => x == row).source
      );

    if (
      this.item.find((x) => x == row).rhythm &&
      this.isJson(this.item.find((x) => x == row).rhythm)
    )
      this.item.find((x) => x == row).rhythm = JSON.parse(
        this.item.find((x) => x == row).rhythm
      );

    if (
      this.item.find((x) => x == row).volume &&
      this.isJson(this.item.find((x) => x == row).volume)
    )
      this.item.find((x) => x == row).volume = JSON.parse(
        this.item.find((x) => x == row).volume
      );

    if (
      this.item.find((x) => x == row).character &&
      this.isJson(this.item.find((x) => x == row).character)
    )
      this.item.find((x) => x == row).character = JSON.parse(
        this.item.find((x) => x == row).character
      );

    if (
      this.item.find((x) => x == row).oxygenSource &&
      this.isJson(this.item.find((x) => x == row).oxygenSource)
    )
      this.item.find((x) => x == row).oxygenSource = JSON.parse(
        this.item.find((x) => x == row).oxygenSource
      );

    if (
      this.item.find((x) => x == row).oxygenFlowRate &&
      this.isJson(this.item.find((x) => x == row).oxygenFlowRate)
    )
      this.item.find((x) => x == row).oxygenFlowRate = JSON.parse(
        this.item.find((x) => x == row).oxygenFlowRate
      );

    this.onChartParameterEdit.emit(row);
    //  this.tableComponent.refresh();
  }

  deleteItem(row: ChartParameterDetailModel) {
    var deleteText = this.translationService.translate(
      "Common.YouWantToDelete"
    );
    Swal.fire({
      title: "Warning",
      text: deleteText,
      icon: "question",
      cancelButtonText: "<label>No</label>",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, Delete",
    }).then((result) => {
      if (result.value) {
        let index = this.item.findIndex((x) => x == row);
        this.item.splice(index, 1);
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.DeleteMsg")
        );
        this.tableComponent.refresh();
      }
    });
  }

  isJson(str) {
    try {
      JSON.parse(str);
    } catch (e) {
      return false;
    }
    return true;
  }
}

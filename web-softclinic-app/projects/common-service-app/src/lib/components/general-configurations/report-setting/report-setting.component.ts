import { ChangeDetectorRef, Component, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { SharedService } from '../../../services/shared.service';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ReportTemplateConfig } from '../../../models/report-template-config-model';
import { CommonDropdownModel, CommonMethod, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { PaperPrintService } from '../../../services/paper-print-service';
import { ReportTemplateConfigService } from '../../../services/report-template-config-service';
import { RejectedResponse } from 'pck-api';
import { faCog } from '@fortawesome/free-solid-svg-icons';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { AngularEditorConfig } from '@kolkov/angular-editor';

@Component({
  selector: 'cmn-report-setting',
  templateUrl: './report-setting.component.html',
  styleUrls: ['./report-setting.component.scss']
})
export class ReportSettingComponent implements OnInit {
  @ViewChild("listTable", { static: true }) public tableComponent: InlineEditableTableComponent;
  @ViewChild("peperSettingmodalContent", { static: true }) peperSettingmodalContent: TemplateRef<any>;
  @ViewChild("reportFooterSettingmodalContent", { static: true }) reportFooterSettingmodalContent: TemplateRef<any>;
  @Input() submitted: boolean;
  @Input() ReportSettingformGroup: FormGroup;
  @Input() item: ReportTemplateConfig;
  @Input() formGroup: FormGroup;
  /** When true, only the report table is non-interactive; doctor scope stays usable. Mirrors ReportSettingDetail from parent. */
  @Input() reportTableReadonly = true;

  config: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    sanitize: false,
    height: '15rem',
    minHeight: '5rem',
    placeholder: 'Enter text here...',
    translate: 'no',
    toolbarHiddenButtons: [
      ['insertImage', 'insertVideo']  // Hide these two buttons
    ]
  };

  /** Paper modal doctor scope (margins) only for this report `name` from master data. */
  private readonly reportNameDoctorPaperScope = "DWB";

  private readonly emptyGuid = "00000000-0000-0000-0000-000000000000";

  customLargeWidth = '650px';
  reportdata: any;
  reportFooter: string;
  reportTemplateData: any;
  facilityId: string;
  /** Empty = facility default rows; otherwise merges overrides from report_template_config.doctor_id. */
  selectedDoctorId = "";
  /**
   * True only after paper popup Apply with a specific doctor (DWB). Row Save then may include doctorId;
   * otherwise treat save as facility / all-doctors and clear doctorId so facility row is not polluted.
   */
  private paperModalAppliedDoctorScope = false;
  /** Carries paper-modal doctor scope into async persist after onRowEdit clears the flag above. */
  private pendingSaveDoctorPaperScope = false;
  doctorDropdownData: CommonDropdownModel[] = [];
  doctorFormControl = new FormControl("");
  private lastFacilityIdForReport = "";
  faCog = faCog;
  reportConfigData: Array<ReportTemplateConfig>;
  tenantId = this.common.getTokenValue("TenantId");
  modalReference: NgbModalRef;
  data: ReportTemplateConfig;
  PaperSettingformgroup = new FormGroup({
    reportFooter: new FormControl(""),
    defaultPrint: new FormControl(""),
    pageType: new FormControl(""),
    headerHeight: new FormControl(""),
    footerHeight: new FormControl(""),
    plainHeader: new FormControl(""),
    plainFooter: new FormControl(""),
    plainLeft: new FormControl(""),
    plainRight: new FormControl(""),
    letterHeader: new FormControl(""),
    letterFooter: new FormControl(""),
    letterLeft: new FormControl(""),
    letterRight: new FormControl("")
  });

  constructor(private paperPrintService: PaperPrintService,
    public common: CommonMethod,
    public reportTemplateConfigService: ReportTemplateConfigService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.sharedService.getdoctor().then((response: any) => {
      const doctors = (Array.isArray(response) ? response : [])
        .map((d: any) => {
          const rawId = d.id ?? d.Id;
          const label = d.displayName || d.name || d.Name || "";
          return {
            id: rawId != null && rawId !== "" ? String(rawId) : "",
            name: label,
            displayName: label,
          } as CommonDropdownModel;
        })
        .filter((d) => d.id !== "");
      this.doctorDropdownData = [
        {
          id: "",
          name: "All",
          displayName: "All",
        },
        ...doctors,
      ];
    });
    this.prepareDataSource();
  }

  private updateDoctorScopeFromDropdown(doctorId: string) {
    this.selectedDoctorId =
      doctorId && doctorId !== "00000000-0000-0000-0000-000000000000" ? doctorId : "";
    this.doctorFormControl.setValue(this.selectedDoctorId, { emitEvent: false });
  }

  /** ng-select (change) may emit the row object; bindValue keeps model as id string — normalize. */
  private normalizeDoctorNgSelectValue(value: any): string {
    if (value == null) {
      return "";
    }
    if (typeof value === "object") {
      const raw = value.id;
      return raw == null || raw === "" ? "" : String(raw);
    }
    return String(value);
  }

  /** compareWith: stable match for "" / null and string ids. */
  comparePaperModalDoctorOption = (o: CommonDropdownModel, selected: string | null | undefined): boolean => {
    const sid = selected == null || selected === "" ? "" : String(selected);
    const oid = o == null || o.id == null || o.id === "" ? "" : String(o.id);
    return sid === oid;
  };

  isReportNameDoctorPaperScope(reportName: string | undefined | null): boolean {
    return (reportName || "").trim().toUpperCase() === this.reportNameDoctorPaperScope.toUpperCase();
  }

  private isFacilityScopeConfig(c: ReportTemplateConfig): boolean {
    const d = c.doctorId;
    return d == null || d === "" || d === this.emptyGuid;
  }

  /** Same facility+report+doctor scope (for matching grid row after save). */
  private sameDoctorScope(a?: string, b?: string): boolean {
    const na = !a || a === this.emptyGuid ? "" : String(a).toLowerCase();
    const nb = !b || b === this.emptyGuid ? "" : String(b).toLowerCase();
    return na === nb;
  }

  private hasPersistedConfigId(id?: string | null): boolean {
    return id != null && id !== "" && id !== this.emptyGuid;
  }

  /** List APIs often omit margin fields; load full row for edit/display. */
  private async hydrateReportConfigIfNeeded(
    config: ReportTemplateConfig | undefined
  ): Promise<ReportTemplateConfig | undefined> {
    if (!config || !this.hasPersistedConfigId(config.id)) {
      return config;
    }
    try {
      return await this.reportTemplateConfigService.getPaperPrintDetail(config.id);
    } catch {
      return config;
    }
  }

  /** Keep reactive form controls in sync with `data` (gc-mat-* reads FormControl values). */
  private syncPaperSettingFormFromData(): void {
    const d = this.data;
    if (!d) {
      return;
    }
    this.PaperSettingformgroup.patchValue(
      {
        reportFooter: d.reportFooter ?? "",
        defaultPrint: d.defaultPrint ?? "",
        pageType: d.pageType ?? "",
        headerHeight: d.headerHeight ?? "",
        footerHeight: d.footerHeight ?? "",
        plainHeader: d.plainHeader ?? "",
        plainFooter: d.plainFooter ?? "",
        plainLeft: d.plainLeft ?? "",
        plainRight: d.plainRight ?? "",
        letterHeader: d.letterHeader ?? "",
        letterFooter: d.letterFooter ?? "",
        letterLeft: d.letterLeft ?? "",
        letterRight: d.letterRight ?? "",
      },
      { emitEvent: false }
    );
  }

  /** Paper layout fields only (for doctor row fallback from facility defaults). */
  private readonly paperLayoutFieldKeys: (keyof ReportTemplateConfig)[] = [
    "defaultPrint",
    "pageType",
    "headerHeight",
    "footerHeight",
    "plainHeader",
    "plainFooter",
    "plainLeft",
    "plainRight",
    "letterHeader",
    "letterFooter",
    "letterLeft",
    "letterRight",
  ];

  /**
   * Reload paper modal `data` when doctor dropdown changes — does not refresh the grid (keeps row Save enabled).
   */
  private async reloadPaperModalRowFromServer(reportName: string): Promise<void> {
    if (!this.facilityId) {
      return;
    }
    const hasDoctor =
      !!this.selectedDoctorId && this.selectedDoctorId !== this.emptyGuid;

    const facilityConfigs = await this.reportTemplateConfigService.getreportDataByFacility(
      this.facilityId,
      ""
    );
    let facilityBase = facilityConfigs?.find(
      (c) => c.reportName === reportName && this.isFacilityScopeConfig(c)
    );
    facilityBase = await this.hydrateReportConfigIfNeeded(facilityBase);

    let match: ReportTemplateConfig | undefined;
    if (hasDoctor) {
      const doctorConfigs = await this.reportTemplateConfigService.getreportDataByFacility(
        this.facilityId,
        this.selectedDoctorId
      );
      const sid = String(this.selectedDoctorId || "").toLowerCase();
      match = doctorConfigs?.find(
        (c) =>
          c.reportName === reportName &&
          String(c.doctorId || "").toLowerCase() === sid
      );
      if (!match) {
        match = doctorConfigs?.find((c) => c.reportName === reportName);
      }
      match = await this.hydrateReportConfigIfNeeded(match);
    } else {
      match = facilityBase;
    }

    const next: Record<string, any> = { ...this.data };

    if (match) {
      this.mergeReportConfigIntoGroupedRow(next, match);
    } else if (hasDoctor && facilityBase) {
      delete next.id;
      next.doctorId = this.selectedDoctorId;
      for (const key of this.paperLayoutFieldKeys) {
        const v = facilityBase[key];
        if (v !== undefined && v !== null) {
          next[key as string] = v;
        }
      }
    } else if (!hasDoctor && facilityBase) {
      this.mergeReportConfigIntoGroupedRow(next, facilityBase);
    }

    this.data = next as ReportTemplateConfig;
    this.syncPaperSettingFormFromData();
    this.cdr.detectChanges();
  }

  /**
   * Doctor-scoped API rows may only include margin fields; do not overwrite existing merged values
   * with null/undefined from the server (would clear reportId / flags in the grid and on save).
   */
  private mergeReportConfigIntoGroupedRow(target: Record<string, any>, config: ReportTemplateConfig) {
    if (config.id != null && config.id !== "" && config.id !== "00000000-0000-0000-0000-000000000000") {
      target.id = config.id;
    }
    if (config.doctorId != null && String(config.doctorId) !== "") {
      target.doctorId = config.doctorId;
    }
    const keys: (keyof ReportTemplateConfig)[] = [
      "reportId",
      "peperSettingApplicable",
      "reportFooterApplicable",
      "reportFooter",
      "defaultPrint",
      "pageType",
      "headerHeight",
      "footerHeight",
      "plainHeader",
      "plainFooter",
      "plainLeft",
      "plainRight",
      "letterHeader",
      "letterFooter",
      "letterLeft",
      "letterRight",
    ];
    for (const key of keys) {
      const v = config[key];
      if (v !== undefined && v !== null) {
        (target as any)[key] = v;
      }
    }
  }

  /** Non–paper-setting fields: same for facility + every doctor row for this report. */
  private applySharedFieldsFromSource(target: ReportTemplateConfig, source: ReportTemplateConfig): void {
    const keys: (keyof ReportTemplateConfig)[] = [
      "reportId",
      "peperSettingApplicable",
      "reportFooterApplicable",
      "reportFooter",
    ];
    for (const key of keys) {
      const v = source[key];
      if (v !== undefined) {
        (target as any)[key] = v;
      }
    }
  }

  private applyPaperFieldsFromSource(target: ReportTemplateConfig, source: ReportTemplateConfig): void {
    for (const key of this.paperLayoutFieldKeys) {
      const v = source[key];
      if (v !== undefined) {
        (target as any)[key] = v;
      }
    }
  }

  /**
   * All persisted rows for this report at this facility (facility + every doctor override), deduped by id.
   * Prefers dedicated backend API; then OData; then getreportDataByFacility per doctor.
   */
  private async collectTargetsForReportSave(reportName: string): Promise<ReportTemplateConfig[]> {
    if (!this.facilityId || !reportName) {
      return [];
    }

    const dedupe = (list: ReportTemplateConfig[]): ReportTemplateConfig[] => {
      const byId = new Map<string, ReportTemplateConfig>();
      for (const c of list) {
        if (c.reportName !== reportName || !this.hasPersistedConfigId(c.id)) {
          continue;
        }
        byId.set(String(c.id).toLowerCase(), c);
      }
      return [...byId.values()];
    };

    try {
      const apiRows = await this.reportTemplateConfigService.getAllConfigsByFacilityAndReport(
        this.facilityId,
        reportName
      );
      const fromApi = dedupe(apiRows ?? []);
      if (fromApi.length > 0) {
        return fromApi;
      }
    } catch {
      /* continue to OData / fallback */
    }

    let rows = await this.reportTemplateConfigService.getReportConfigsForFacilityAndReportName(
      this.facilityId,
      reportName
    );
    if (!rows.length) {
      const allAtFacility = await this.reportTemplateConfigService.getReportConfigsForFacilityOData(
        this.facilityId
      );
      rows = (allAtFacility ?? []).filter((c) => c.reportName === reportName);
    }

    const fromOdata = dedupe(rows);
    if (fromOdata.length > 0) {
      return fromOdata;
    }

    const byId = new Map<string, ReportTemplateConfig>();
    const addList = (list: ReportTemplateConfig[] | undefined) => {
      for (const c of list ?? []) {
        if (c.reportName !== reportName || !this.hasPersistedConfigId(c.id)) {
          continue;
        }
        byId.set(String(c.id).toLowerCase(), c);
      }
    };

    const base = await this.reportTemplateConfigService.getreportDataByFacility(this.facilityId, "");
    addList(base);

    const doctorIds = new Set<string>();
    for (const d of this.doctorDropdownData) {
      if (d.id && d.id !== "") {
        doctorIds.add(String(d.id));
      }
    }
    if (doctorIds.size === 0) {
      try {
        const response: any = await this.sharedService.getdoctor();
        const list = Array.isArray(response) ? response : [];
        for (const doc of list) {
          const rawId = doc?.id ?? doc?.Id;
          if (rawId != null && rawId !== "") {
            doctorIds.add(String(rawId));
          }
        }
      } catch {
        /* ignore */
      }
    }

    for (const docId of doctorIds) {
      try {
        const perDoc = await this.reportTemplateConfigService.getreportDataByFacility(
          this.facilityId,
          docId
        );
        addList(perDoc);
      } catch {
        /* skip doctor */
      }
    }

    return [...byId.values()];
  }

  /** Paper modal template: show doctor dropdown only for DWB. */
  paperModalShowsDoctorScope(): boolean {
    return this.isReportNameDoctorPaperScope(this.data?.reportName);
  }

  getDoctorMarginHint(): string {
    const key = "ApplicationConfigurations.DoctorMarginScopeHint";
    const t = this.translationService.translate(key);
    if (t && t !== key) {
      return t;
    }
    return "All: facility-wide defaults for each report ID. Select a doctor to view or save margins for that doctor only.";
  }

  getreporttemplatedata() {
    if (this.facilityId) {
      this.reportTemplateConfigService.getreportDataByFacility(this.facilityId, this.selectedDoctorId).then((res) => {
        this.reportConfigData = res;
        console.log(res);
      })
    }
  }
  prepareDataSource() {
    if (this.facilityId !== this.lastFacilityIdForReport) {
      this.selectedDoctorId = "";
      this.doctorFormControl.setValue("", { emitEvent: false });
      this.lastFacilityIdForReport = this.facilityId;
    }
    this.tableComponent.bind(() =>
      new Promise(async (resolve, reject) => {
        // Full facility list only — do not pass modal doctor filter (would hide rows / break merge).
        if (this.facilityId) {
          this.reportConfigData = await this.reportTemplateConfigService.getreportDataByFacility(
            this.facilityId,
            ""
          );
        }
        this.reportdata = await this.paperPrintService.fetchOdata("", "id,name,displayName,reportId");
        this.reportTemplateData = new Array<ReportTemplateConfig>();
        const groupedData = this.reportdata.value.reduce((acc, x) => {
          if (!acc[x.name]) {
            acc[x.name] = {
              reportName: x.name,
              reportIds: [x.reportId],
              facilityId: this.facilityId,
              tenantId: this.tenantId
            };
          } else {
            acc[x.name].reportIds.push(x.reportId);
          }
          return acc;
        }, {});

        if (this.reportConfigData != null) {
          const byReport = new Map<string, ReportTemplateConfig[]>();
          for (const config of this.reportConfigData) {
            if (!config?.reportName) {
              continue;
            }
            const arr = byReport.get(config.reportName) ?? [];
            arr.push(config);
            byReport.set(config.reportName, arr);
          }

          for (const [reportName, configs] of byReport) {
            const facilityRow = configs.find((c) => this.isFacilityScopeConfig(c));
            const primary = facilityRow ?? configs[0];
            const data = groupedData[reportName];
            if (data) {
              this.mergeReportConfigIntoGroupedRow(data, primary);
            } else {
              groupedData[reportName] = {
                reportName: primary.reportName,
                reportIds: groupedData[reportName]
                  ? groupedData[reportName].reportIds
                  : (primary as any).reportIds,
                facilityId: this.facilityId,
                tenantId: this.tenantId
              };
              this.mergeReportConfigIntoGroupedRow(groupedData[reportName], primary);
            }
          }
        }

        for (const key in groupedData) {
          if (groupedData.hasOwnProperty(key)) {
            const data = new ReportTemplateConfig();
            data.reportName = groupedData[key].reportName;
            data.reportIds = groupedData[key].reportIds.sort(); // Sort reportIds
            data.reportId = groupedData[key]?.reportId;
            data.facilityId = groupedData[key].facilityId;
            data.tenantId = groupedData[key].tenantId;
            data.id = groupedData[key]?.id;
            data.doctorId = groupedData[key]?.doctorId;
            data.peperSettingApplicable = groupedData[key]?.peperSettingApplicable;
            data.reportFooterApplicable = groupedData[key]?.reportFooterApplicable;
            data._isEditing = false;
            data.defaultPrint = groupedData[key]?.defaultPrint;
            data.pageType = groupedData[key]?.pageType;
            data.headerHeight = groupedData[key]?.headerHeight;
            data.footerHeight = groupedData[key]?.footerHeight;
            data.plainHeader = groupedData[key]?.plainHeader;
            data.plainFooter = groupedData[key]?.plainFooter;
            data.plainLeft = groupedData[key]?.plainLeft;
            data.plainRight = groupedData[key]?.plainRight;
            data.letterHeader = groupedData[key]?.letterHeader;
            data.letterFooter = groupedData[key]?.letterFooter;
            data.letterLeft = groupedData[key]?.letterLeft;
            data.letterRight = groupedData[key]?.letterRight;
            data.reportFooter = groupedData[key]?.reportFooter;
            this.reportFooter = data.reportFooter;
            this.reportTemplateData.push(data);
          }
        }

        resolve(this.reportTemplateData);
        console.log(this.reportTemplateData);
      })
    );
    this.tableComponent.refresh();
  }

  /** Doctor dropdown lives only in paper-setting modal (report margins). */
  onDoctorSelectionInPaperModal(doctorId: string | null | undefined) {
    const id = this.normalizeDoctorNgSelectValue(doctorId);
    const reportName = this.data?.reportName;
    this.updateDoctorScopeFromDropdown(id);
    if (!this.facilityId || !reportName) {
      return;
    }
    void this.reloadPaperModalRowFromServer(reportName).catch(() => {
      /* optional: silent; dropdown already updated */
    });
  }

  onTextValueChange(text) {
    this.item.reportFooter = text;
  }

  onSelectFilterCheckbox(event, row) {
    row.peperSettingApplicable = event.checked;
    this.item.peperSettingApplicable = event.checked;
  }

  onSelectFooterApplicableCheckbox(event, row) {
    row.reportFooterApplicable = event.checked;
    this.item.reportFooterApplicable = event.checked;
  }

  OnPeperSettingClick(row) {
    console.log('Type of row.peperSettingApplicable:', row.peperSettingApplicable);
    this.paperModalAppliedDoctorScope = false;
    this.data = { ...row };
    console.log("this.data:", this.data);
    if (this.isReportNameDoctorPaperScope(row.reportName)) {
      this.updateDoctorScopeFromDropdown("");
    }
    this.modalReference = this.common.OpenNgbModal(this.peperSettingmodalContent, false, true, null, 'lg');
    setTimeout(() => {
      this.syncPaperSettingFormFromData();
      this.cdr.detectChanges();
    }, 0);
  }

  checkIconDisabled(row): boolean {
    return !row._isEditing || !row.peperSettingApplicable;
  }

  checkFooterIconDisabled(row): boolean {
    return !row._isEditing || !row.reportFooterApplicable;
  }

  OnReportFooterSettingClick(row) {
    console.log('Type of row.reportFooterApplicable:', row.reportFooterApplicable);
    this.data = { ...row };
    console.log("Footer setting data:", this.data);
    this.modalReference = this.common.OpenNgbModal(this.reportFooterSettingmodalContent, false, true, null, 'lg');
  }

  saveFooterSettings() {
    const tableRow = this.reportTemplateData.find(row => row.reportName === this.data.reportName);
    if (tableRow) {
      Object.assign(tableRow, this.data);
    }
    this.item = this.data;
    this.modalReference.close();
  }

  onCancelFooterEdit() {
    console.log('Cancel footer edit method called');
    this.modalReference.close();
  }


  onClosePopUp() {
    this.paperModalAppliedDoctorScope = false;
    this.PaperSettingformgroup.reset();
    this.modalReference.close();
  }

  onCancelEdit() {
    console.log('Cancel method called');
    this.paperModalAppliedDoctorScope = false;
    this.modalReference.close();
  }

  /**
   * Paper popup Save: no API. Child emits margin fields; merge into grid row + modal model so row Save sends all changes.
   */
  onPaperSettingsApply(paperPartial: Partial<ReportTemplateConfig>) {
    const tableRow = this.reportTemplateData.find((r) => r.reportName === this.data.reportName);
    if (tableRow) {
      Object.assign(tableRow, paperPartial);
    }
    Object.assign(this.data, paperPartial);

    this.paperModalAppliedDoctorScope = false;
    if (this.isReportNameDoctorPaperScope(this.data.reportName)) {
      const docId =
        this.selectedDoctorId && this.selectedDoctorId !== this.emptyGuid
          ? this.selectedDoctorId
          : undefined;
      if (tableRow) {
        tableRow.doctorId = docId;
      }
      this.data.doctorId = docId;
      this.paperModalAppliedDoctorScope = !!docId;
    }

    this.modalReference.close();
  }

  editDataBind(event: any) {
    if (event && event.facilityId == undefined && event.facilityId == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("EmployeeServiceGroup.SelectFaciltyId")
      );
    }
    event._isEditing = true;
  }

  onReportIdChange(event: any, row: any) {
    row.reportId = event.value;
    this.item.reportId = event.value;
  }


  onRowEdit(event: any) {
    console.log('onRowEdit called with:', event);

    // Only save if row was in editing mode
    if (!event._isEditing) {
      return;
    }

    // Full row save from the grid only (reportId, flags, etc.). Do not merge paper modal `this.item`.
    const allowDoctorOnSave = this.paperModalAppliedDoctorScope;
    this.paperModalAppliedDoctorScope = false;
    this.pendingSaveDoctorPaperScope = allowDoctorOnSave;

    this.item = { ...event };
    if (!allowDoctorOnSave) {
      this.item.doctorId = undefined;
    }
    if (!this.item.doctorId || this.item.doctorId === this.emptyGuid) {
      this.item.doctorId = undefined;
    }

    // Set all rows to non-editing mode
    this.reportTemplateData.forEach(row => row._isEditing = false);
    event._isEditing = false;

    void this.persistReportTemplateRow().catch((rejected: RejectedResponse) => {
      console.log('Save failed:', rejected);
      this.formValidationService.BindServerErrors(this.ReportSettingformGroup, rejected);
    });
  }

  /**
   * Shared fields (reportId, flags, footer, …) apply to facility + every doctor row for this report.
   * Paper/margin fields are doctor-specific only when save follows paper popup Apply with a doctor (DWB).
   */
  private async persistReportTemplateRow(): Promise<void> {
    const doctorPaperOnly = this.pendingSaveDoctorPaperScope;
    this.pendingSaveDoctorPaperScope = false;

    const item = { ...this.item };
    if (!this.facilityId) {
      return;
    }

    if (!doctorPaperOnly) {
      item.doctorId = undefined;
    }
    if (!item.doctorId || item.doctorId === this.emptyGuid) {
      item.doctorId = undefined;
    }

    const targets = await this.collectTargetsForReportSave(item.reportName);

    if (targets.length === 0) {
      const toCreate = { ...item };
      delete (toCreate as any).id;
      if (!doctorPaperOnly) {
        toCreate.doctorId = undefined;
      }
      console.log("Creating new record with reportId:", item.reportId);
      await this.reportTemplateConfigService.create(toCreate);
      this.formValidationService.showSuccessToast(
        this.translationService.translate("Common.SaveMsg")
      );
      this.prepareDataSource();
      return;
    }

    let doctorPaperApplied = false;

    for (const t of targets) {
      if (!this.hasPersistedConfigId(t.id)) {
        continue;
      }
      const detail = await this.reportTemplateConfigService.getPaperPrintDetail(t.id);
      this.applySharedFieldsFromSource(detail, item);
      const isFac = this.isFacilityScopeConfig(detail);
      if (isFac) {
        if (!doctorPaperOnly) {
          this.applyPaperFieldsFromSource(detail, item);
        }
      } else {
        if (doctorPaperOnly && item.doctorId && this.sameDoctorScope(detail.doctorId, item.doctorId)) {
          this.applyPaperFieldsFromSource(detail, item);
          doctorPaperApplied = true;
        }
      }
      await this.reportTemplateConfigService.update(detail);
    }

    if (doctorPaperOnly && item.doctorId && !doctorPaperApplied) {
      const facilityTarget = targets.find((x) => this.isFacilityScopeConfig(x));
      let toCreate: ReportTemplateConfig;
      if (facilityTarget && this.hasPersistedConfigId(facilityTarget.id)) {
        const facDetail = await this.reportTemplateConfigService.getPaperPrintDetail(facilityTarget.id);
        toCreate = { ...facDetail };
        delete (toCreate as any).id;
        toCreate.doctorId = item.doctorId;
        this.applySharedFieldsFromSource(toCreate, item);
        this.applyPaperFieldsFromSource(toCreate, item);
      } else {
        toCreate = { ...item };
        delete (toCreate as any).id;
        toCreate.doctorId = item.doctorId;
      }
      await this.reportTemplateConfigService.create(toCreate);
    }

    this.formValidationService.showSuccessToast(
      this.translationService.translate("Common.UpdateMsg")
    );
    this.prepareDataSource();
  }
}

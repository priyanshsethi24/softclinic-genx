import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { ResourceTranslationService } from "pck-general-components";
import Swal from "sweetalert2";
import {
  ConfirmMappingLine,
  ConfirmMappingPayload,
  MachineResultLineStatus,
  MachineResultRecord,
  MappingSuggestion,
} from "../../../models/machine-result";
import { MachineResultService } from "../../../services/machine-result-service";

interface LineDecision {
  line: MachineResultLineStatus;
  selectedSuggestionIndex: number;
}

/**
 * Detail panel for a single pending machine-result record. Shows each result
 * line, the engine's top suggestions, and lets the operator pick which
 * parameter the result should bind to. On Confirm, the picks are POSTed to
 * /machine-results/confirm-mapping.
 *
 * Behaviour:
 *   - status MAPPED: shown read-only, no picker.
 *   - status NEEDS_SOFT_CONFIRMATION: top suggestion pre-selected (one click).
 *   - status NEEDS_USER_CONFIRMATION / NEEDS_USER_SELECTION: operator must pick.
 *   - lines without any suggestion show a notice — operator can still skip.
 */
@Component({
  selector: "lab-pending-machine-result-detail",
  templateUrl: "./pending-machine-result-detail.component.html",
  styleUrls: ["./pending-machine-result-detail.component.scss"],
})
export class PendingMachineResultDetailComponent implements OnInit {
  @Input() record!: MachineResultRecord;
  @Output() closed = new EventEmitter<boolean>();

  decisions: LineDecision[] = [];
  saving = false;

  constructor(
    private machineResultService: MachineResultService,
    public translationService: ResourceTranslationService,
  ) {}

  ngOnInit(): void {
    this.decisions = (this.record?.lines || []).map((line) => {
      const preIdx =
        (line.suggestions || []).findIndex((s) => s.preSelected);
      return {
        line,
        selectedSuggestionIndex: preIdx >= 0 ? preIdx : (line.suggestions?.length ? 0 : -1),
      };
    });
  }

  isAlreadyMapped(line: MachineResultLineStatus): boolean {
    return (line.status || "").toUpperCase() === "MAPPED";
  }

  hasSuggestions(line: MachineResultLineStatus): boolean {
    return !!line.suggestions && line.suggestions.length > 0;
  }

  selectedSuggestion(d: LineDecision): MappingSuggestion | null {
    if (d.selectedSuggestionIndex < 0) return null;
    return d.line.suggestions?.[d.selectedSuggestionIndex] ?? null;
  }

  pickedCount(): number {
    return this.decisions.filter(
      (d) => this.isAlreadyMapped(d.line) || this.selectedSuggestion(d) != null,
    ).length;
  }

  totalCount(): number {
    return this.decisions.length;
  }

  confidenceClass(c: number): string {
    if (c >= 90) return "pmr-conf-high";
    if (c >= 75) return "pmr-conf-medium";
    if (c > 0) return "pmr-conf-low";
    return "pmr-conf-none";
  }

  selectIndex(d: LineDecision, idx: number): void {
    d.selectedSuggestionIndex = idx;
  }

  confirm(): void {
    if (this.saving) return;

    const mappings: ConfirmMappingLine[] = [];
    for (const d of this.decisions) {
      if (this.isAlreadyMapped(d.line)) continue;
      const pick = this.selectedSuggestion(d);
      if (!pick) continue;
      mappings.push({
        code: d.line.code,
        selectedInvestigationCode: pick.investigationCode,
        selectedParameterId: pick.parameterId,
        loinc: d.line.loinc,
      });
    }

    if (mappings.length === 0) {
      Swal.fire({
        icon: "warning",
        title: this.translationService.translate("PendingMachineResults.NothingToConfirm.Title"),
        text: this.translationService.translate("PendingMachineResults.NothingToConfirm.Body"),
      });
      return;
    }

    const payload: ConfirmMappingPayload = {
      recordId: this.record.recordId,
      mappings,
    };

    this.saving = true;
    this.machineResultService
      .confirmMapping(payload)
      .then((updated) => {
        const fullyProcessed = (updated?.status || "").toUpperCase() === "PROCESSED";
        Swal.fire({
          icon: fullyProcessed ? "success" : "info",
          title: fullyProcessed
            ? this.translationService.translate("PendingMachineResults.Saved.Title")
            : this.translationService.translate("PendingMachineResults.PartiallySaved.Title"),
          text:
            updated?.message ||
            `${updated?.mappedLines ?? mappings.length} of ${updated?.totalLines ?? this.decisions.length} bound.`,
        });
        this.closed.emit(true);
      })
      .catch((err) => {
        Swal.fire({
          icon: "error",
          title: this.translationService.translate("Common.Error"),
          text: err?.errors?.[0]?.field || err?.message || "Confirm mapping failed.",
        });
      })
      .finally(() => {
        this.saving = false;
      });
  }

  cancel(): void {
    this.closed.emit(false);
  }
}

import { Component, OnInit, ViewChild, TemplateRef } from "@angular/core";
import { Router } from "@angular/router";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { MatTableDataSource } from "@angular/material/table";
import { ResourceTranslationService } from "pck-general-components";
import Swal from "sweetalert2";
import {
  MachineResultRecord,
  MappingStats,
} from "../../../models/machine-result";
import { MachineResultService } from "../../../services/machine-result-service";

/**
 * Lists the records in /laboratory/api/machine-results/pending — i.e. samples
 * the edge app has pushed but the mapping engine couldn't fully auto-resolve.
 * The detail row reveals the per-test-line picker; clicking Confirm posts to
 * /confirm-mapping which writes the bound results onto the patient's bill.
 */
@Component({
  selector: "app-pending-machine-results",
  templateUrl: "./pending-machine-results.component.html",
  styleUrls: ["./pending-machine-results.component.scss"],
})
export class PendingMachineResultsComponent implements OnInit {
  @ViewChild("detailModal", { static: true }) detailModal: TemplateRef<unknown>;

  dataSource = new MatTableDataSource<MachineResultRecord>([]);
  displayedColumns = [
    "sampleId",
    "machineName",
    "totals",
    "status",
    "createdAt",
    "actions",
  ];
  stats: MappingStats | null = null;
  loading = false;
  selected: MachineResultRecord | null = null;
  filterText = "";

  private modalRef: NgbModalRef | null = null;

  constructor(
    private machineResultService: MachineResultService,
    public translationService: ResourceTranslationService,
    private modalService: NgbModal,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.loading = true;
    Promise.all([
      this.machineResultService.getPending(),
      this.machineResultService.getMappingStats().catch(() => null),
    ])
      .then(([records, stats]) => {
        this.dataSource.data = records ?? [];
        this.stats = stats;
        this.applyFilter();
      })
      .catch((err) => {
        Swal.fire({
          icon: "error",
          title: this.translationService.translate("Common.Error"),
          text: err?.errors?.[0]?.field || err?.message || "Failed to load pending machine results.",
        });
      })
      .finally(() => {
        this.loading = false;
      });
  }

  onFilterChange(value: string): void {
    this.filterText = value || "";
    this.applyFilter();
  }

  private applyFilter(): void {
    const f = this.filterText.trim().toLowerCase();
    this.dataSource.filter = f;
    this.dataSource.filterPredicate = (rec, search) => {
      if (!search) return true;
      return (
        (rec.sampleId || "").toLowerCase().includes(search) ||
        (rec.status || "").toLowerCase().includes(search)
      );
    };
  }

  open(record: MachineResultRecord): void {
    this.selected = record;
    this.modalRef = this.modalService.open(this.detailModal, {
      size: "xl",
      backdrop: "static",
      keyboard: false,
      windowClass: "pending-mr-modal",
    });
  }

  closeDetail(refresh: boolean): void {
    this.modalRef?.close();
    this.modalRef = null;
    this.selected = null;
    if (refresh) {
      this.refresh();
    }
  }
}

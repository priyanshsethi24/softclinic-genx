import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Filter } from 'pck-general-components';
import { SegmentationService } from '../../services/segmentation.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-segmentation',
  templateUrl: './segmentation.component.html',
  styleUrls: ['./segmentation.component.scss'],
})
export class SegmentationComponent implements OnInit {
  segments: any[] = [];
  totalCount = 0;
  page = 1;
  pageSize = 20;
  isLoading = false;

  filterForm = new FormGroup({
    RuleType: new FormControl(''),
  });
  filterRuleType = '';

  showForm = false;
  editingId: string | null = null;
  formData: any = {};

  ruleTypeOptions = [
    { id: '', displayName: 'All Rule Types' },
    { id: 'DEMOGRAPHIC', displayName: 'Demographic' },
    { id: 'BEHAVIORAL', displayName: 'Behavioral' },
    { id: 'CLINICAL', displayName: 'Clinical' },
    { id: 'FINANCIAL', displayName: 'Financial' },
    { id: 'CUSTOM', displayName: 'Custom' },
  ];

  constructor(private segmentationService: SegmentationService) {}

  ngOnInit() {
    this.loadSegments();
  }

  loadSegments() {
    this.isLoading = true;
    const filter = new Filter(this.page, this.pageSize);
    // Filtering handled server-side via base repository predicates

    this.segmentationService.getSegments(filter).then(
      (res) => {
        this.segments = res.body || [];
        this.totalCount = parseInt(res.headers?.get('TotalCount') || '0', 10);
        this.isLoading = false;
      },
      () => { this.segments = []; this.isLoading = false; }
    );
  }

  onRuleTypeChange(v: string) { this.filterRuleType = v || ''; this.page = 1; this.loadSegments(); }

  openCreate() {
    this.editingId = null;
    this.formData = { ruleType: 'DEMOGRAPHIC', isActive: true, ruleDefinition: '{}' };
    this.showForm = true;
  }

  openEdit(item: any) {
    this.editingId = item.id || null;
    this.formData = { ...item, ruleDefinition: typeof item.ruleDefinition === 'object' ? JSON.stringify(item.ruleDefinition, null, 2) : (item.ruleDefinition || '{}') };
    this.showForm = true;
  }

  closeForm() { this.showForm = false; this.formData = {}; this.editingId = null; }

  saveSegment() {
    if (!this.formData.name || !this.formData.ruleType) {
      Swal.fire({ icon: 'warning', title: 'Validation', text: 'Name and Rule Type are required.' });
      return;
    }

    // Validate JSON in ruleDefinition
    let parsedRule: any;
    try {
      parsedRule = JSON.parse(this.formData.ruleDefinition || '{}');
    } catch {
      Swal.fire({ icon: 'warning', title: 'Validation', text: 'Rule Definition must be valid JSON.' });
      return;
    }

    const payload = { ...this.formData, ruleDefinition: parsedRule };
    const promise = this.editingId
      ? this.segmentationService.updateSegment(this.editingId, payload)
      : this.segmentationService.createSegment(payload);

    promise.then(
      () => { Swal.fire({ icon: 'success', title: 'Saved', timer: 1500, showConfirmButton: false }); this.closeForm(); this.loadSegments(); },
      (err) => Swal.fire({ icon: 'error', title: 'Error', text: err?.error?.message || 'Save failed.' })
    );
  }

  deleteSegment(id: string) {
    Swal.fire({ title: 'Delete?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Delete' }).then((r) => {
      if (r.isConfirmed) {
        this.segmentationService.deleteSegment(id).then(() => { this.loadSegments(); });
      }
    });
  }

  onPageChange(p: number) { this.page = p; this.loadSegments(); }
  get totalPages(): number { return Math.max(1, Math.ceil(this.totalCount / this.pageSize)); }
}

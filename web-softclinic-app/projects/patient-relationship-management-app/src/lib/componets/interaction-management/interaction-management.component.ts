import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Filter } from 'pck-general-components';
import { InteractionService } from '../../services/interaction.service';
import { InteractionModel } from '../../models/interaction.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-interaction-management',
  templateUrl: './interaction-management.component.html',
  styleUrls: ['./interaction-management.component.scss'],
})
export class InteractionManagementComponent implements OnInit {
  interactions: InteractionModel[] = [];
  totalCount = 0;
  page = 1;
  pageSize = 20;
  isLoading = false;

  // Filters
  filterForm = new FormGroup({
    Channel: new FormControl(''),
    InteractionType: new FormControl(''),
  });
  filterChannel = '';
  filterType = '';

  // Create/Edit
  showForm = false;
  editingId: string | null = null;
  formData: InteractionModel = {};

  // Detail + Notes
  selectedInteraction: InteractionModel | null = null;
  newNoteText = '';

  channelOptions = [
    { id: '', displayName: 'All Channels' },
    { id: 'PHONE', displayName: 'Phone' },
    { id: 'EMAIL', displayName: 'Email' },
    { id: 'WHATSAPP', displayName: 'WhatsApp' },
    { id: 'WALK_IN', displayName: 'Walk-in' },
    { id: 'PORTAL', displayName: 'Portal' },
    { id: 'CHATBOT', displayName: 'Chatbot' },
  ];

  typeOptions = [
    { id: '', displayName: 'All Types' },
    { id: 'CALL', displayName: 'Call' },
    { id: 'EMAIL', displayName: 'Email' },
    { id: 'CHAT', displayName: 'Chat' },
    { id: 'VISIT', displayName: 'Visit' },
    { id: 'INQUIRY', displayName: 'Inquiry' },
    { id: 'FOLLOW_UP', displayName: 'Follow-up' },
  ];

  directionOptions = [
    { id: 'INBOUND', displayName: 'Inbound' },
    { id: 'OUTBOUND', displayName: 'Outbound' },
  ];

  constructor(private interactionService: InteractionService) {}

  ngOnInit() {
    this.loadInteractions();
  }

  loadInteractions() {
    this.isLoading = true;
    const filter = new Filter(this.page, this.pageSize);
    const options: any = {};
    if (this.filterChannel) options.channel = this.filterChannel;
    if (this.filterType) options.interactionType = this.filterType;

    this.interactionService.getInteractions(filter, options).then(
      (res) => {
        this.interactions = res.body || [];
        this.totalCount = parseInt(res.headers?.get('TotalCount') || '0', 10);
        this.isLoading = false;
      },
      () => { this.interactions = []; this.isLoading = false; }
    );
  }

  onChannelChange(value: string) {
    this.filterChannel = value || '';
    this.page = 1;
    this.loadInteractions();
  }

  onTypeChange(value: string) {
    this.filterType = value || '';
    this.page = 1;
    this.loadInteractions();
  }

  openCreate() {
    this.editingId = null;
    this.formData = { direction: 'INBOUND', interactionStatus: 'COMPLETED', interactionAt: new Date().toISOString() };
    this.showForm = true;
  }

  openEdit(item: InteractionModel) {
    this.editingId = item.id || null;
    this.formData = { ...item };
    this.showForm = true;
  }

  closeForm() {
    this.showForm = false;
    this.formData = {};
    this.editingId = null;
  }

  saveInteraction() {
    if (!this.formData.patientId || !this.formData.channel || !this.formData.interactionType) {
      Swal.fire({ icon: 'warning', title: 'Validation', text: 'Patient, Channel, and Type are required.' });
      return;
    }
    const promise = this.editingId
      ? this.interactionService.updateInteraction(this.editingId, this.formData)
      : this.interactionService.createInteraction(this.formData);

    promise.then(
      () => {
        Swal.fire({ icon: 'success', title: 'Saved', timer: 1500, showConfirmButton: false });
        this.closeForm();
        this.loadInteractions();
      },
      (err) => Swal.fire({ icon: 'error', title: 'Error', text: err?.error?.message || 'Save failed.' })
    );
  }

  deleteInteraction(id: string) {
    Swal.fire({ title: 'Delete?', text: 'This interaction will be removed.', icon: 'warning', showCancelButton: true, confirmButtonText: 'Delete' }).then((r) => {
      if (r.isConfirmed) {
        this.interactionService.deleteInteraction(id).then(
          () => { this.loadInteractions(); },
          (err) => Swal.fire({ icon: 'error', title: 'Error', text: err?.error?.message || 'Delete failed.' })
        );
      }
    });
  }

  viewDetail(item: InteractionModel) {
    this.interactionService.getInteractionById(item.id!).then(
      (detail) => { this.selectedInteraction = detail; },
      () => { this.selectedInteraction = item; }
    );
  }

  closeDetail() {
    this.selectedInteraction = null;
    this.newNoteText = '';
  }

  addNote() {
    if (!this.newNoteText.trim() || !this.selectedInteraction?.id) return;
    this.interactionService.addNote(this.selectedInteraction.id, this.newNoteText.trim()).then(
      (note) => {
        this.selectedInteraction!.notes = this.selectedInteraction!.notes || [];
        this.selectedInteraction!.notes.unshift(note);
        this.newNoteText = '';
      },
      (err) => Swal.fire({ icon: 'error', title: 'Error', text: err?.error?.message || 'Failed to add note.' })
    );
  }

  onPageChange(newPage: number) {
    this.page = newPage;
    this.loadInteractions();
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalCount / this.pageSize));
  }
}

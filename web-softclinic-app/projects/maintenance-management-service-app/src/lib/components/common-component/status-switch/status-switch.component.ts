import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'maintenance-status-switch',
  templateUrl: './status-switch.component.html',
  styleUrls: ['./status-switch.component.css']
})
export class StatusSwitchComponent implements OnInit {

  @Input() status: string = 'ACTIVE';
  @Input() disabled: boolean = false;
  @Input() label: string = 'Common.Status';
  @Output() statusChange = new EventEmitter<string>();
  translatedLabel: string;

  constructor(
    private resourceTranslationService: ResourceTranslationService
  ) {
  }

  ngOnInit() {
    this.translatedLabel = this.resourceTranslationService.translate(this.label);
  }

  setStatus() {
    // if (!this.disabled) {
    this.status = this.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    this.statusChange.emit(this.status);
    // }
  }
}
import { Component, Input, Output, EventEmitter } from "@angular/core";

@Component({
  selector: "asset-status-switch",
  /* standalone: true,
  imports: [CommonModule], */
  templateUrl: "./status-switch.component.html",
  styleUrls: ["./status-switch.component.css"],
})
export class StatusSwitchComponent {
  @Input() status: string = "Active";
  @Input() disabled: boolean = false;
  @Input() label: string = "Common.Status";
  @Output() statusChange = new EventEmitter<string>();

  setStatus(newStatus: string) {
    if (!this.disabled) {
      this.status = newStatus;
      this.statusChange.emit(newStatus);
    }
  }
}

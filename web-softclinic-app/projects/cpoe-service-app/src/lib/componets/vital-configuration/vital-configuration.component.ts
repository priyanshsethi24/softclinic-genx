import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'cpoe-vital-configuration',
  templateUrl: './vital-configuration.component.html',
  styleUrls: ['./vital-configuration.component.css']
})
export class VitalConfigurationComponent implements OnInit {

  @Input() vitalId: string = '';
  @Input() vitalName: string = '';
  @Input() unit: string = '';

  @Input() minValue: number = 0;
  @Input() maxValue: number = 0;
  @Input() onlyNumericValue: boolean = false;

  constructor(public activeModal: NgbActiveModal) {}

  ngOnInit(): void {}

  onSave(): void {
    this.activeModal.close({
      vitalId: this.vitalId,
      activeStatus: !!this.onlyNumericValue,
      minValue: Number(this.minValue ?? 0),
      maxValue: Number(this.maxValue ?? 0)
    });
  }

  onCancel(): void {
    this.activeModal.dismiss();
  }

}

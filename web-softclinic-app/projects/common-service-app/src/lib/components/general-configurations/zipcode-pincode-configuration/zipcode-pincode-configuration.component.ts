import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { GeneralApplicationConfigurationModel } from '../../../models/general-application-configuration-model';

@Component({
  selector: 'cmn-zipcode-pincode-configuration',
  templateUrl: './zipcode-pincode-configuration.component.html',
  styleUrls: ['./zipcode-pincode-configuration.component.css']
})
export class ZipcodePincodeConfigurationComponent implements OnInit {

  constructor() { }

  @Input() submitted: boolean;
  @Input() pincodeconfigurationformGroup: FormGroup;
  @Input() item: GeneralApplicationConfigurationModel = new GeneralApplicationConfigurationModel()

  ngOnInit(): void {
  }

  get f() {
    return this.pincodeconfigurationformGroup.controls;
  }

  pincodeLengthChange(event) {
    if (event && event.value)
      this.item.pincodeLength = event.value;
  }

  // Allow only digits 0-9 and dot (.)
  allowOnlyDigits(event: KeyboardEvent): void {
    const key = event.key;
    if (!/^[0-9.]$/.test(key)) {
      event.preventDefault();
    }
  }

  blockNonDigitPaste(event: ClipboardEvent): void {
    const pastedText = event.clipboardData?.getData('text') || '';
    if (!/^[0-9.]+$/.test(pastedText)) {
      event.preventDefault();
    }
  }

  // Sanitize input to remove anything except digits and dot
  removeNonDigitInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const sanitized = input.value.replace(/[^0-9.]/g, '');
    input.value = sanitized;   // <- important: update the textbox value
  }

  PincodeMandatoryChange(event) {
    this.item.isPincodeMandatory = !this.item.isPincodeMandatory;
  }
}

import { Directive, ElementRef, Input, OnInit, OnDestroy } from '@angular/core';
import { ButtonStateService } from '../services/button-state.service';
import { Subscription } from 'rxjs';

@Directive({
  selector: '[appSaveButton]'
})
export class SaveButtonDirective implements OnInit, OnDestroy {
  @Input() buttonId: string;
  private subscription: Subscription;

  constructor(
    private el: ElementRef,
    private buttonStateService: ButtonStateService
  ) {}

  ngOnInit() {
    if (!this.buttonId) {
      this.buttonId = 'save-btn-' + Math.random().toString(36).substr(2, 9);
    }

    // Subscribe to button state changes
    this.subscription = this.buttonStateService.getButtonState(this.buttonId)
      .subscribe(isDisabled => {
        if (isDisabled) {
          this.el.nativeElement.setAttribute('disabled', 'true');
          this.el.nativeElement.classList.add('btn-disabled');
        } else {
          this.el.nativeElement.removeAttribute('disabled');
          this.el.nativeElement.classList.remove('btn-disabled');
        }
      });

    // Add click handler to disable button on click
    this.el.nativeElement.addEventListener('click', this.onButtonClick.bind(this));
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  private onButtonClick(event: Event) {
    // Disable button immediately on click
    this.buttonStateService.disableButton(this.buttonId);
    
    // Re-enable after 3 seconds as fallback
    setTimeout(() => {
      this.buttonStateService.enableButton(this.buttonId);
    }, 3000);
  }
}
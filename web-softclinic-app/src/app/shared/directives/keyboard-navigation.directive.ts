import { Directive, HostListener, ElementRef, Input } from '@angular/core';
import { KeyboardNavigationService } from '../services/keyboard-navigation.service';

@Directive({
  selector: '[appKeyboardNav]'
})
export class KeyboardNavigationDirective {
  @Input() appKeyboardNav: boolean = true;

  constructor(
    private el: ElementRef,
    private keyboardNavService: KeyboardNavigationService
  ) {}

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (!this.appKeyboardNav) return;
    
    const handled = this.keyboardNavService.handleKeyNavigation(
      event,
      this.el.nativeElement
    );
  }
}

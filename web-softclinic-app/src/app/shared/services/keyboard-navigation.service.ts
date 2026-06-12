import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class KeyboardNavigationService {
  private focusableSelectors = 'input:not([disabled]):not([readonly]), select:not([disabled]), textarea:not([disabled]):not([readonly]), button:not([disabled]), [tabindex]:not([tabindex="-1"]), ng-select:not([disabled])';

  handleKeyNavigation(event: KeyboardEvent, container?: HTMLElement): boolean {
    const target = event.target as HTMLElement;
    const key = event.key;
    const root = container || document.body;

    // Check if we're inside ng-select
    const ngSelect = target.closest('ng-select');
    const isNgSelectOpen = ngSelect?.classList.contains('ng-select-opened');
    
    // Don't interfere with ng-select when it's open
    if (isNgSelectOpen) return false;

    // Handle Space key for checkboxes
    if (key === ' ' && ((target as HTMLInputElement).type === 'checkbox' || target.getAttribute('type') === 'checkbox')) {
      return false; // Let browser handle checkbox toggle
    }

    switch (key) {
      case 'Enter':
        return this.handleEnter(event, target, root);
      case 'ArrowUp':
        return this.handleArrowUp(event, target, root, ngSelect);
      case 'ArrowDown':
        return this.handleArrowDown(event, target, root, ngSelect);
      case 'ArrowLeft':
        return this.handleArrowLeft(event, target, root, ngSelect);
      case 'ArrowRight':
        return this.handleArrowRight(event, target, root, ngSelect);
      default:
        return false;
    }
  }

  private handleEnter(event: KeyboardEvent, target: HTMLElement, root: HTMLElement): boolean {
    if (target.tagName === 'TEXTAREA') return false;
    
    // Handle checkbox toggle with Enter key
    if ((target as HTMLInputElement).type === 'checkbox' || target.getAttribute('type') === 'checkbox') {
      const checkbox = target as HTMLInputElement;
      checkbox.checked = !checkbox.checked;
      checkbox.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }
    
    event.preventDefault();
    this.focusNext(target, root);
    return true;
  }

  private handleArrowUp(event: KeyboardEvent, target: HTMLElement, root: HTMLElement, ngSelect?: Element | null): boolean {
    if (target.tagName === 'TEXTAREA') return false;
    if (target.tagName === 'SELECT' && (target as HTMLSelectElement).size > 1) return false;
    if (ngSelect) {
      event.preventDefault();
      this.focusPreviousFromNgSelect(ngSelect as HTMLElement, root);
      return true;
    }
    event.preventDefault();
    this.focusPrevious(target, root);
    return true;
  }

  private handleArrowDown(event: KeyboardEvent, target: HTMLElement, root: HTMLElement, ngSelect?: Element | null): boolean {
    if (target.tagName === 'TEXTAREA') return false;
    if (target.tagName === 'SELECT' && (target as HTMLSelectElement).size > 1) return false;
    if (ngSelect) {
      event.preventDefault();
      this.focusNextFromNgSelect(ngSelect as HTMLElement, root);
      return true;
    }
    event.preventDefault();
    this.focusNext(target, root);
    return true;
  }

  private handleArrowLeft(event: KeyboardEvent, target: HTMLElement, root: HTMLElement, ngSelect?: Element | null): boolean {
    if (target.tagName === 'TEXTAREA') return false;
    if (target.tagName === 'SELECT') {
      event.preventDefault();
      this.focusPrevious(target, root);
      return true;
    }
    if (ngSelect) {
      event.preventDefault();
      this.focusPreviousFromNgSelect(ngSelect as HTMLElement, root);
      return true;
    }
    const input = target as HTMLInputElement;
    if (input.type === 'text' || input.type === 'email' || input.type === 'tel' || input.type === 'number') {
      if (input.selectionStart !== 0) return false;
    }
    event.preventDefault();
    this.focusPrevious(target, root);
    return true;
  }

  private handleArrowRight(event: KeyboardEvent, target: HTMLElement, root: HTMLElement, ngSelect?: Element | null): boolean {
    if (target.tagName === 'TEXTAREA') return false;
    if (target.tagName === 'SELECT') {
      event.preventDefault();
      this.focusNext(target, root);
      return true;
    }
    if (ngSelect) {
      event.preventDefault();
      this.focusNextFromNgSelect(ngSelect as HTMLElement, root);
      return true;
    }
    const input = target as HTMLInputElement;
    if (input.type === 'text' || input.type === 'email' || input.type === 'tel' || input.type === 'number') {
      if (input.selectionStart !== input.value.length) return false;
    }
    event.preventDefault();
    this.focusNext(target, root);
    return true;
  }

  private focusNext(current: HTMLElement, root: HTMLElement): void {
    const elements = this.getFocusableElements(root);
    const currentIndex = elements.indexOf(current);
    const nextIndex = (currentIndex + 1) % elements.length;
    this.focusElement(elements[nextIndex]);
  }

  private focusPrevious(current: HTMLElement, root: HTMLElement): void {
    const elements = this.getFocusableElements(root);
    const currentIndex = elements.indexOf(current);
    const prevIndex = currentIndex === 0 ? elements.length - 1 : currentIndex - 1;
    this.focusElement(elements[prevIndex]);
  }

  private focusNextFromNgSelect(ngSelect: HTMLElement, root: HTMLElement): void {
    const elements = this.getFocusableElements(root);
    const currentIndex = elements.indexOf(ngSelect);
    const nextIndex = (currentIndex + 1) % elements.length;
    this.focusElement(elements[nextIndex]);
  }

  private focusPreviousFromNgSelect(ngSelect: HTMLElement, root: HTMLElement): void {
    const elements = this.getFocusableElements(root);
    const currentIndex = elements.indexOf(ngSelect);
    const prevIndex = currentIndex === 0 ? elements.length - 1 : currentIndex - 1;
    this.focusElement(elements[prevIndex]);
  }

  private focusElement(element: HTMLElement): void {
    if (!element) return;
    
    // Check if it's ng-select
    if (element.tagName.toLowerCase() === 'ng-select') {
      const input = element.querySelector('input');
      if (input) {
        input.focus();
        return;
      }
    }
    
    element.focus();
  }

  private getFocusableElements(root: HTMLElement): HTMLElement[] {
    return Array.from(root.querySelectorAll(this.focusableSelectors))
      .filter(el => this.isVisible(el as HTMLElement)) as HTMLElement[];
  }

  private isVisible(element: HTMLElement): boolean {
    return !!(element.offsetWidth || element.offsetHeight || element.getClientRects().length);
  }
}

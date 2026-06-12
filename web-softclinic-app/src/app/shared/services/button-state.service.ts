import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ButtonStateService {
  private buttonStates = new Map<string, BehaviorSubject<boolean>>();

  constructor() { }

  /**
   * Disable a button by its identifier
   * @param buttonId Unique identifier for the button
   */
  disableButton(buttonId: string): void {
    if (!this.buttonStates.has(buttonId)) {
      this.buttonStates.set(buttonId, new BehaviorSubject<boolean>(false));
    }
    this.buttonStates.get(buttonId).next(true);
  }

  /**
   * Enable a button by its identifier
   * @param buttonId Unique identifier for the button
   */
  enableButton(buttonId: string): void {
    if (!this.buttonStates.has(buttonId)) {
      this.buttonStates.set(buttonId, new BehaviorSubject<boolean>(false));
    }
    this.buttonStates.get(buttonId).next(false);
  }

  /**
   * Get the disabled state observable for a button
   * @param buttonId Unique identifier for the button
   */
  getButtonState(buttonId: string): BehaviorSubject<boolean> {
    if (!this.buttonStates.has(buttonId)) {
      this.buttonStates.set(buttonId, new BehaviorSubject<boolean>(false));
    }
    return this.buttonStates.get(buttonId);
  }

  /**
   * Check if a button is currently disabled
   * @param buttonId Unique identifier for the button
   */
  isButtonDisabled(buttonId: string): boolean {
    if (!this.buttonStates.has(buttonId)) {
      return false;
    }
    return this.buttonStates.get(buttonId).value;
  }

  /**
   * Clear all button states
   */
  clearAllStates(): void {
    this.buttonStates.clear();
  }
}
import { ButtonStateService } from '../services/button-state.service';

export class ComponentUpdater {
  
  /**
   * Standard save method implementation for components
   * @param component The component instance
   * @param saveFunction The actual save function to execute
   * @param buttonStateService The button state service
   * @param buttonId Optional button ID
   */
  static handleSave(
    component: any, 
    saveFunction: () => Promise<any>, 
    buttonStateService: ButtonStateService,
    buttonId: string = 'save-btn'
  ): void {
    // Disable button
    buttonStateService.disableButton(buttonId);
    
    // Execute save function
    saveFunction()
      .then(() => {
        // Re-enable button on success
        buttonStateService.enableButton(buttonId);
      })
      .catch(() => {
        // Re-enable button on error
        buttonStateService.enableButton(buttonId);
      });
  }

  /**
   * Update save method in existing component
   * @param event The click event
   * @param originalSaveLogic The original save logic
   */
  static updateExistingSaveMethod(event: Event, originalSaveLogic: () => void): void {
    const button = (event.target as HTMLElement).closest('button') || event.target as HTMLElement;
    
    // Disable button
    button.setAttribute('disabled', 'true');
    
    try {
      // Execute original logic
      originalSaveLogic();
    } catch (error) {
      // Re-enable on error
      button.removeAttribute('disabled');
      throw error;
    }
  }
}
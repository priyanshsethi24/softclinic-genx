/**
 * Simple utility for managing save button states without dependency injection
 */
export class SaveButtonHelper {
  
  /**
   * Disable a button and return a function to re-enable it
   * @param event The click event from the button
   * @returns Function to re-enable the button
   */
  static disableButton(event: Event): () => void {
    const button = SaveButtonHelper.getButtonFromEvent(event);
    
    if (button) {
      button.setAttribute('disabled', 'true');
      button.classList.add('btn-disabled');
      
      // Fallback to re-enable after 5 seconds
      const fallbackTimeout = setTimeout(() => {
        SaveButtonHelper.enableButton(button);
      }, 5000);
      
      // Return function to re-enable
      return () => {
        clearTimeout(fallbackTimeout);
        SaveButtonHelper.enableButton(button);
      };
    }
    
    return () => {}; // No-op if button not found
  }
  
  /**
   * Get button element from click event
   */
  private static getButtonFromEvent(event: Event): HTMLButtonElement | null {
    const target = event.target as HTMLElement;
    
    // If target is the button
    if (target.tagName === 'BUTTON') {
      return target as HTMLButtonElement;
    }
    
    // If target is inside a button (like a label)
    const button = target.closest('button');
    return button as HTMLButtonElement;
  }
  
  /**
   * Enable a button
   */
  private static enableButton(button: HTMLButtonElement): void {
    button.removeAttribute('disabled');
    button.classList.remove('btn-disabled');
  }
  
  /**
   * Wrap a save operation with button disable/enable
   * @param event The click event
   * @param saveOperation The async save operation
   */
  static async handleSave(event: Event, saveOperation: () => Promise<any>): Promise<any> {
    const enableButton = SaveButtonHelper.disableButton(event);
    
    try {
      const result = await saveOperation();
      enableButton();
      return result;
    } catch (error) {
      enableButton();
      throw error;
    }
  }
}
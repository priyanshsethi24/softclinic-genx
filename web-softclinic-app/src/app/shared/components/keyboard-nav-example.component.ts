import { Component } from '@angular/core';

@Component({
  selector: 'app-keyboard-nav-example',
  template: `
    <div class="container mt-4">
      <div class="card">
        <div class="card-header">
          <h4>Keyboard Navigation Example</h4>
          <p class="text-muted mb-0">Use Tab, Enter, or Arrow keys to navigate between fields</p>
        </div>
        
        <div class="card-body" appKeyboardNav>
          <form>
            <div class="row">
              <div class="col-md-6">
                <div class="form-group">
                  <label>First Name *</label>
                  <input type="text" class="form-control" placeholder="Enter first name" />
                </div>
              </div>
              
              <div class="col-md-6">
                <div class="form-group">
                  <label>Last Name *</label>
                  <input type="text" class="form-control" placeholder="Enter last name" />
                </div>
              </div>
            </div>
            
            <div class="row">
              <div class="col-md-6">
                <div class="form-group">
                  <label>Email *</label>
                  <input type="email" class="form-control" placeholder="Enter email" />
                </div>
              </div>
              
              <div class="col-md-6">
                <div class="form-group">
                  <label>Phone *</label>
                  <input type="tel" class="form-control" placeholder="Enter phone" />
                </div>
              </div>
            </div>
            
            <div class="row">
              <div class="col-md-6">
                <div class="form-group">
                  <label>Gender *</label>
                  <select class="form-control">
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              
              <div class="col-md-6">
                <div class="form-group">
                  <label>Date of Birth *</label>
                  <input type="date" class="form-control" />
                </div>
              </div>
            </div>
            
            <div class="form-group">
              <label>Address</label>
              <textarea class="form-control" rows="3" placeholder="Enter address"></textarea>
            </div>
            
            <div class="row">
              <div class="col-md-4">
                <div class="form-group">
                  <label>City</label>
                  <input type="text" class="form-control" placeholder="Enter city" />
                </div>
              </div>
              
              <div class="col-md-4">
                <div class="form-group">
                  <label>State</label>
                  <select class="form-control">
                    <option value="">Select State</option>
                    <option value="state1">State 1</option>
                    <option value="state2">State 2</option>
                  </select>
                </div>
              </div>
              
              <div class="col-md-4">
                <div class="form-group">
                  <label>Zip Code</label>
                  <input type="text" class="form-control" placeholder="Enter zip" />
                </div>
              </div>
            </div>
            
            <div class="form-group">
              <div class="custom-control custom-checkbox">
                <input type="checkbox" class="custom-control-input" id="terms" />
                <label class="custom-control-label" for="terms">
                  I agree to terms and conditions
                </label>
              </div>
            </div>
            
            <div class="form-group mb-0">
              <button type="submit" class="btn btn-primary mr-2">Submit</button>
              <button type="button" class="btn btn-secondary mr-2">Cancel</button>
              <button type="button" class="btn btn-outline-primary">Reset</button>
            </div>
          </form>
        </div>
      </div>
      
      <div class="card mt-3">
        <div class="card-body">
          <h5>Keyboard Shortcuts:</h5>
          <ul>
            <li><strong>Tab:</strong> Move to next field</li>
            <li><strong>Shift + Tab:</strong> Move to previous field</li>
            <li><strong>Enter:</strong> Move to next field (like Tab)</li>
            <li><strong>Arrow Down:</strong> Move to next field</li>
            <li><strong>Arrow Up:</strong> Move to previous field</li>
            <li><strong>Arrow Right:</strong> Move to next field (except in text inputs)</li>
            <li><strong>Arrow Left:</strong> Move to previous field (except in text inputs)</li>
          </ul>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .form-group {
      margin-bottom: 1rem;
    }
    
    label {
      font-weight: 500;
      margin-bottom: 0.5rem;
    }
    
    .card {
      box-shadow: 0 0 10px rgba(0,0,0,0.1);
    }
  `]
})
export class KeyboardNavExampleComponent {
  constructor() {}
}

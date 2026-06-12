import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModelPreventiveMaintenanceDetailsComponent } from './model-preventive-maintenance-details.component';

describe('ModelPreventiveMaintenanceDetailsComponent', () => {
  let component: ModelPreventiveMaintenanceDetailsComponent;
  let fixture: ComponentFixture<ModelPreventiveMaintenanceDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ModelPreventiveMaintenanceDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ModelPreventiveMaintenanceDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

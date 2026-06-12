import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModelPreventiveMaintenanceComponent } from './model-preventive-maintenance.component';

describe('ModelPreventiveMaintenanceComponent', () => {
  let component: ModelPreventiveMaintenanceComponent;
  let fixture: ComponentFixture<ModelPreventiveMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ModelPreventiveMaintenanceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ModelPreventiveMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeProfessionalBiometricsDetailComponent } from './employee-professional-biometrics-detail.component';

describe('EmployeeProfessionalBiometricsDetailComponent', () => {
  let component: EmployeeProfessionalBiometricsDetailComponent;
  let fixture: ComponentFixture<EmployeeProfessionalBiometricsDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EmployeeProfessionalBiometricsDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeProfessionalBiometricsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

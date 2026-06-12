import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatienteligibilityComponent } from './patienteligibility.component';

describe('PatienteligibilityComponent', () => {
  let component: PatienteligibilityComponent;
  let fixture: ComponentFixture<PatienteligibilityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PatienteligibilityComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PatienteligibilityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

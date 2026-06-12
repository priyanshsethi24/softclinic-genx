import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatienteligibilitydetailComponent } from './patienteligibilitydetail.component';

describe('PatienteligibilitydetailComponent', () => {
  let component: PatienteligibilitydetailComponent;
  let fixture: ComponentFixture<PatienteligibilitydetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatienteligibilitydetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatienteligibilitydetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientChiefComplaintsComponent } from './patient-chief-complaints.component';

describe('PatientChiefComplaintsComponent', () => {
  let component: PatientChiefComplaintsComponent;
  let fixture: ComponentFixture<PatientChiefComplaintsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientChiefComplaintsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientChiefComplaintsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientledgerComponent } from './patientledger.component';

describe('PatientledgerComponent', () => {
  let component: PatientledgerComponent;
  let fixture: ComponentFixture<PatientledgerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PatientledgerComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientledgerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

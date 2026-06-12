import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmissionPatienthistoryComponent } from './admission-patienthistory.component';

describe('AdmissionPatienthistoryComponent', () => {
  let component: AdmissionPatienthistoryComponent;
  let fixture: ComponentFixture<AdmissionPatienthistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmissionPatienthistoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdmissionPatienthistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientAllergyAddComponent } from './patient-allergy-add.component';

describe('PatientAllergyAddComponent', () => {
  let component: PatientAllergyAddComponent;
  let fixture: ComponentFixture<PatientAllergyAddComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientAllergyAddComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientAllergyAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

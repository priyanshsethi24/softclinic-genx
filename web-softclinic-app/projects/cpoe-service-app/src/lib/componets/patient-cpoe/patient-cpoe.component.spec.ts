import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientCpoeComponent } from './patient-cpoe.component';

describe('PatientCpoeComponent', () => {
  let component: PatientCpoeComponent;
  let fixture: ComponentFixture<PatientCpoeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PatientCpoeComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientCpoeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

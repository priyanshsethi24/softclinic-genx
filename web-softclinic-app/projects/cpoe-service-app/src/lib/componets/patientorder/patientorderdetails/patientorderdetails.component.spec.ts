import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientorderdetailsComponent } from './patientorderdetails.component';

describe('PatientorderdetailsComponent', () => {
  let component: PatientorderdetailsComponent;
  let fixture: ComponentFixture<PatientorderdetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientorderdetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientorderdetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientOrderDetailsComponent } from './patient-order-details.component';

describe('PatientOrderDetailsComponent', () => {
  let component: PatientOrderDetailsComponent;
  let fixture: ComponentFixture<PatientOrderDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientOrderDetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientOrderDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

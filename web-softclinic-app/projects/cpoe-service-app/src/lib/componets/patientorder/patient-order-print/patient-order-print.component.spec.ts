import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientOrderPrintComponent } from './patient-order-print.component';

describe('PatientOrderPrintComponent', () => {
  let component: PatientOrderPrintComponent;
  let fixture: ComponentFixture<PatientOrderPrintComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientOrderPrintComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientOrderPrintComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

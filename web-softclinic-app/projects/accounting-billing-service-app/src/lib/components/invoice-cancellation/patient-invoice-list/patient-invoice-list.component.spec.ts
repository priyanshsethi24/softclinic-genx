import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientInvoiceListComponent } from './patient-invoice-list.component';

describe('PatientInvoiceListComponent', () => {
  let component: PatientInvoiceListComponent;
  let fixture: ComponentFixture<PatientInvoiceListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PatientInvoiceListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientInvoiceListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

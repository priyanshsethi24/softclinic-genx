import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeePaymentInformationComponent } from './employee-payment-information.component';

describe('EmployeePaymentInformationComponent', () => {
  let component: EmployeePaymentInformationComponent;
  let fixture: ComponentFixture<EmployeePaymentInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmployeePaymentInformationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeePaymentInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

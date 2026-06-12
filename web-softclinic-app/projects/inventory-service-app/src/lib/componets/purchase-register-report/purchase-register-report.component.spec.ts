import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseRegisterReportComponent } from './purchase-register-report.component';

describe('PurchaseRegisterReportComponent', () => {
  let component: PurchaseRegisterReportComponent;
  let fixture: ComponentFixture<PurchaseRegisterReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseRegisterReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseRegisterReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

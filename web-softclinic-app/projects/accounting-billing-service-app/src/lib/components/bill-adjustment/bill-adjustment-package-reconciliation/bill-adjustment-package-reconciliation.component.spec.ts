import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillAdjustmentPackageReconciliationComponent } from './bill-adjustment-package-reconciliation.component';

describe('BillAdjustmentPackageReconciliationComponent', () => {
  let component: BillAdjustmentPackageReconciliationComponent;
  let fixture: ComponentFixture<BillAdjustmentPackageReconciliationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillAdjustmentPackageReconciliationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BillAdjustmentPackageReconciliationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

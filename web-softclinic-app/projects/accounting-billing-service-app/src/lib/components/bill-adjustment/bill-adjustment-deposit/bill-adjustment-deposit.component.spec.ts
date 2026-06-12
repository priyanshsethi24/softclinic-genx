import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillAdjustmentDepositComponent } from './bill-adjustment-deposit.component';

describe('BillAdjustmentDepositComponent', () => {
  let component: BillAdjustmentDepositComponent;
  let fixture: ComponentFixture<BillAdjustmentDepositComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillAdjustmentDepositComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BillAdjustmentDepositComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

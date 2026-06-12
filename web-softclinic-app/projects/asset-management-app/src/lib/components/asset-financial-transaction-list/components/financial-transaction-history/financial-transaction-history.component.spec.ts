import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FinancialTransactionHistoryComponent } from './financial-transaction-history.component';

describe('FinancialTransactionHistoryComponent', () => {
  let component: FinancialTransactionHistoryComponent;
  let fixture: ComponentFixture<FinancialTransactionHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FinancialTransactionHistoryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FinancialTransactionHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

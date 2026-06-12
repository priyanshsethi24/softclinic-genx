import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssetFinancialTransactionListComponent } from './asset-financial-transaction-list.component';

describe('AssetFinancialTransactionListComponent', () => {
  let component: AssetFinancialTransactionListComponent;
  let fixture: ComponentFixture<AssetFinancialTransactionListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AssetFinancialTransactionListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssetFinancialTransactionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

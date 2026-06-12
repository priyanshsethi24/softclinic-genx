import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssetFinancialTransactionComponent } from './asset-financial-transaction.component';

describe('AssetFinancialTransactionComponent', () => {
  let component: AssetFinancialTransactionComponent;
  let fixture: ComponentFixture<AssetFinancialTransactionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AssetFinancialTransactionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssetFinancialTransactionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

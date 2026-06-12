import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseorderSummaryComponent } from './purchaseorder-summary.component';

describe('PurchaseorderSummaryComponent', () => {
  let component: PurchaseorderSummaryComponent;
  let fixture: ComponentFixture<PurchaseorderSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseorderSummaryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseorderSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

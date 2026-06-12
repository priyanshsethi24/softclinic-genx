import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseorderDetailsComponent } from './purchaseorder-details.component';

describe('PurchaseorderDetailsComponent', () => {
  let component: PurchaseorderDetailsComponent;
  let fixture: ComponentFixture<PurchaseorderDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseorderDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseorderDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

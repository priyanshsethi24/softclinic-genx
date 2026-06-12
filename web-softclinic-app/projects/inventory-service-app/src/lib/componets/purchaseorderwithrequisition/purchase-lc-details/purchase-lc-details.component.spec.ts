import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseLcDetailsComponent } from './purchase-lc-details.component';

describe('PurchaseLcDetailsComponent', () => {
  let component: PurchaseLcDetailsComponent;
  let fixture: ComponentFixture<PurchaseLcDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseLcDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseLcDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

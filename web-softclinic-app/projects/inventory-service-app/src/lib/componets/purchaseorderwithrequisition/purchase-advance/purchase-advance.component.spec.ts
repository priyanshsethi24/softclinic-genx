import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseAdvanceComponent } from './purchase-advance.component';

describe('PurchaseAdvanceComponent', () => {
  let component: PurchaseAdvanceComponent;
  let fixture: ComponentFixture<PurchaseAdvanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseAdvanceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseAdvanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseDynamicItemListComponent } from './purchase-dynamic-item-list.component';

describe('PurchaseDynamicItemListComponent', () => {
  let component: PurchaseDynamicItemListComponent;
  let fixture: ComponentFixture<PurchaseDynamicItemListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseDynamicItemListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseDynamicItemListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

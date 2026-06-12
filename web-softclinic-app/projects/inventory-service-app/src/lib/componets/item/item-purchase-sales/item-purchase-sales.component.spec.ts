import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemPurchaseSalesComponent } from './item-purchase-sales.component';

describe('ItemPurchaseSalesComponent', () => {
  let component: ItemPurchaseSalesComponent;
  let fixture: ComponentFixture<ItemPurchaseSalesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ItemPurchaseSalesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemPurchaseSalesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

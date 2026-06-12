import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemAlternateItemsComponent } from './item-alternate-items.component';

describe('ItemAlternateItemsComponent', () => {
  let component: ItemAlternateItemsComponent;
  let fixture: ComponentFixture<ItemAlternateItemsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ItemAlternateItemsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemAlternateItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemCategorysComponent } from './item-categorys.component';

describe('ItemCategorysComponent', () => {
  let component: ItemCategorysComponent;
  let fixture: ComponentFixture<ItemCategorysComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ItemCategorysComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemCategorysComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

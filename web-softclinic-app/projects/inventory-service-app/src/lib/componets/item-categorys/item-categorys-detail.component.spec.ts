import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemCategorysDetailComponent } from './item-categorys-detail.component';

describe('ItemCategorysDetailComponent', () => {
  let component: ItemCategorysDetailComponent;
  let fixture: ComponentFixture<ItemCategorysDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ItemCategorysDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemCategorysDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoodsItemsAddComponent } from './goods-items-add.component';

describe('GoodsItemsAddComponent', () => {
  let component: GoodsItemsAddComponent;
  let fixture: ComponentFixture<GoodsItemsAddComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GoodsItemsAddComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GoodsItemsAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

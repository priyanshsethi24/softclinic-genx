import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoodsItemListComponent } from './goods-item-list.component';

describe('GoodsItemListComponent', () => {
  let component: GoodsItemListComponent;
  let fixture: ComponentFixture<GoodsItemListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GoodsItemListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GoodsItemListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

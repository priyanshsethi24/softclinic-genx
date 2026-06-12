import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoodsItemBatchComponent } from './goods-item-batch.component';

describe('GoodsItemBatchComponent', () => {
  let component: GoodsItemBatchComponent;
  let fixture: ComponentFixture<GoodsItemBatchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GoodsItemBatchComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GoodsItemBatchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoodsItemTaxComponent } from './goods-item-tax.component';

describe('GoodsItemTaxComponent', () => {
  let component: GoodsItemTaxComponent;
  let fixture: ComponentFixture<GoodsItemTaxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GoodsItemTaxComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GoodsItemTaxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

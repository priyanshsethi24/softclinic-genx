import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockConsumptionItemComponent } from './stock-consumption-item.component';

describe('StockConsumptionItemComponent', () => {
  let component: StockConsumptionItemComponent;
  let fixture: ComponentFixture<StockConsumptionItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockConsumptionItemComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockConsumptionItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

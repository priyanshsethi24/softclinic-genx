import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockConsumptionRequestItemDetailComponent } from './stock-consumption-request-item-detail.component';

describe('StockConsumptionRequestItemDetailComponent', () => {
  let component: StockConsumptionRequestItemDetailComponent;
  let fixture: ComponentFixture<StockConsumptionRequestItemDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockConsumptionRequestItemDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockConsumptionRequestItemDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

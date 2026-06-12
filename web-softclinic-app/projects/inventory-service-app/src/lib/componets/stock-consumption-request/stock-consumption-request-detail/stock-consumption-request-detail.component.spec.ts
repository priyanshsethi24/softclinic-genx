import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockConsumptionRequestDetailComponent } from './stock-consumption-request-detail.component';

describe('StockConsumptionRequestDetailComponent', () => {
  let component: StockConsumptionRequestDetailComponent;
  let fixture: ComponentFixture<StockConsumptionRequestDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockConsumptionRequestDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockConsumptionRequestDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

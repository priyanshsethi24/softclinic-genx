import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockConsumptionRequestComponent } from './stock-consumption-request.component';

describe('StockConsumptionRequestComponent', () => {
  let component: StockConsumptionRequestComponent;
  let fixture: ComponentFixture<StockConsumptionRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockConsumptionRequestComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockConsumptionRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

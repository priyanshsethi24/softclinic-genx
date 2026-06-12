import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CurrencyConverationRateComponent } from './currency-converation-rate.component';

describe('CurrencyConverationRateComponent', () => {
  let component: CurrencyConverationRateComponent;
  let fixture: ComponentFixture<CurrencyConverationRateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CurrencyConverationRateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CurrencyConverationRateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

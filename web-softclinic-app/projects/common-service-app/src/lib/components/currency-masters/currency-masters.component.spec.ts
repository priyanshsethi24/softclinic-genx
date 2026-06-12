import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CurrencyMastersComponent } from './currency-masters.component';

describe('CurrencyMastersComponent', () => {
  let component: CurrencyMastersComponent;
  let fixture: ComponentFixture<CurrencyMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CurrencyMastersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CurrencyMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

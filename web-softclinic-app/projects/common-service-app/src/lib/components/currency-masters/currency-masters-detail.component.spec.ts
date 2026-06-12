import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CurrencyMastersDetailComponent } from './currency-masters-detail.component';

describe('CurrencyMastersDetailComponent', () =>
{
  let component: CurrencyMastersDetailComponent;
  let fixture: ComponentFixture<CurrencyMastersDetailComponent>;

  beforeEach(async(() =>
  {
    TestBed.configureTestingModule({
      declarations: [CurrencyMastersDetailComponent]
    })
      .compileComponents();
  }));

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(CurrencyMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () =>
  {
    expect(component).toBeTruthy();
  });
});

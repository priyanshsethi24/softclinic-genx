import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FinancialClassMastersComponent } from './financial-class-masters.component';

describe('FinancialClassMastersComponent', () => {
  let component: FinancialClassMastersComponent;
  let fixture: ComponentFixture<FinancialClassMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FinancialClassMastersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinancialClassMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

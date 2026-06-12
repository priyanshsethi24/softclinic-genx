import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PayScaleMasterSalaryCalculationComponent } from './pay-scale-master-salary-calculation.component';

describe('PayScaleMasterSalaryCalculationComponent', () => {
  let component: PayScaleMasterSalaryCalculationComponent;
  let fixture: ComponentFixture<PayScaleMasterSalaryCalculationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PayScaleMasterSalaryCalculationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PayScaleMasterSalaryCalculationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

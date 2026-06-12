import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepositPrintComponent } from './deposit-print.component';

describe('DepositPrintComponent', () => {
  let component: DepositPrintComponent;
  let fixture: ComponentFixture<DepositPrintComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DepositPrintComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DepositPrintComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RefundPrintComponent } from './refund-print.component';

describe('RefundPrintComponent', () => {
  let component: RefundPrintComponent;
  let fixture: ComponentFixture<RefundPrintComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RefundPrintComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RefundPrintComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

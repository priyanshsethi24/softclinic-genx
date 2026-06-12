import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillingClassComponent } from './billing-class.component';

describe('BillingClassComponent', () => {
  let component: BillingClassComponent;
  let fixture: ComponentFixture<BillingClassComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillingClassComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BillingClassComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

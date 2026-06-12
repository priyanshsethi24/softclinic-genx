import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillingprintsequenceComponent } from './billingprintsequence.component';

describe('BillingprintsequenceComponent', () => {
  let component: BillingprintsequenceComponent;
  let fixture: ComponentFixture<BillingprintsequenceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillingprintsequenceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BillingprintsequenceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

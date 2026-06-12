import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillingServiceDetailsComponent } from './billing-service-details.component';

describe('BillingServiceDetailsComponent', () => {
  let component: BillingServiceDetailsComponent;
  let fixture: ComponentFixture<BillingServiceDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillingServiceDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BillingServiceDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillingEstimentItemComponent } from './billing-estiment-item.component';

describe('BillingEstimentItemComponent', () => {
  let component: BillingEstimentItemComponent;
  let fixture: ComponentFixture<BillingEstimentItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillingEstimentItemComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BillingEstimentItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

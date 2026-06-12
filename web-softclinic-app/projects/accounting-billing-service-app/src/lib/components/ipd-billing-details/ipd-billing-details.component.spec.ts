import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpdBillingDetailsComponent } from './ipd-billing-details.component';

describe('IpdBillingDetailsComponent', () => {
  let component: IpdBillingDetailsComponent;
  let fixture: ComponentFixture<IpdBillingDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IpdBillingDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IpdBillingDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

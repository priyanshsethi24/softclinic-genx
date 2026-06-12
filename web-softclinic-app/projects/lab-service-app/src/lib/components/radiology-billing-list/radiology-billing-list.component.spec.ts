import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RadiologyBillingListComponent } from './radiology-billing-list.component';

describe('RadiologyBillingListComponent', () => {
  let component: RadiologyBillingListComponent;
  let fixture: ComponentFixture<RadiologyBillingListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RadiologyBillingListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RadiologyBillingListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

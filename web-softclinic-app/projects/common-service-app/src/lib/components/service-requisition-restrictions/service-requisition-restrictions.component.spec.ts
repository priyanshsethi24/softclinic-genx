import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceRequisitionRestrictionsComponent } from './service-requisition-restrictions.component';

describe('ServiceRequisitionRestrictionsComponent', () => {
  let component: ServiceRequisitionRestrictionsComponent;
  let fixture: ComponentFixture<ServiceRequisitionRestrictionsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceRequisitionRestrictionsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceRequisitionRestrictionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

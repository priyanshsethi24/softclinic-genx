import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceRequisitionRestrictionsDetailComponent } from './service-requisition-restrictions-detail.component';

describe('ServiceRequisitionRestrictionsDetailComponent', () => {
  let component: ServiceRequisitionRestrictionsDetailComponent;
  let fixture: ComponentFixture<ServiceRequisitionRestrictionsDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceRequisitionRestrictionsDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceRequisitionRestrictionsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceGroupMastersDetailComponent } from './service-group-masters-detail.component';

describe('ServiceGroupMastersDetailComponent', () => {
  let component: ServiceGroupMastersDetailComponent;
  let fixture: ComponentFixture<ServiceGroupMastersDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceGroupMastersDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceGroupMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

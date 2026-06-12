import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceGroupMastersComponent } from './service-group-masters.component';

describe('ServiceGroupMastersComponent', () => {
  let component: ServiceGroupMastersComponent;
  let fixture: ComponentFixture<ServiceGroupMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceGroupMastersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceGroupMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

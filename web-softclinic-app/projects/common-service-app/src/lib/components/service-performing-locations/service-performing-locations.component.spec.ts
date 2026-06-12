import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicePerformingLocationsComponent } from './service-performing-locations.component';

describe('ServicePerformingLocationsComponent', () => {
  let component: ServicePerformingLocationsComponent;
  let fixture: ComponentFixture<ServicePerformingLocationsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServicePerformingLocationsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServicePerformingLocationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

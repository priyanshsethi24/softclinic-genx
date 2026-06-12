import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicePerformingLocationsDetailComponent } from './service-performing-locations-detail.component';

describe('ServicePerformingLocationsDetailComponent', () => {
  let component: ServicePerformingLocationsDetailComponent;
  let fixture: ComponentFixture<ServicePerformingLocationsDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServicePerformingLocationsDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServicePerformingLocationsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

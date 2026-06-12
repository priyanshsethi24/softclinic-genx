import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NonAvailabilityDetailsComponent } from './non-availability-details.component';

describe('NonAvailabilityDetailsComponent', () => {
  let component: NonAvailabilityDetailsComponent;
  let fixture: ComponentFixture<NonAvailabilityDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NonAvailabilityDetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NonAvailabilityDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

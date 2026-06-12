import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AppointmentRestrictionMastersComponent } from './appointment-restriction-masters.component';

describe('AppointmentRestrictionMastersComponent', () => {
  let component: AppointmentRestrictionMastersComponent;
  let fixture: ComponentFixture<AppointmentRestrictionMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AppointmentRestrictionMastersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AppointmentRestrictionMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

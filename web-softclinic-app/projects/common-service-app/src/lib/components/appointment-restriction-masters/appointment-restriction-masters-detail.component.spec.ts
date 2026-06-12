import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AppointmentRestrictionMastersDetailComponent } from './appointment-restriction-masters-detail.component';

describe('AppointmentRestrictionMastersDetailComponent', () => {
  let component: AppointmentRestrictionMastersDetailComponent;
  let fixture: ComponentFixture<AppointmentRestrictionMastersDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AppointmentRestrictionMastersDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AppointmentRestrictionMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AppointmentSlotTypeComponent } from './appointment-slot-type.component';

describe('AppointmentSlotTypeComponent', () => {
  let component: AppointmentSlotTypeComponent;
  let fixture: ComponentFixture<AppointmentSlotTypeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AppointmentSlotTypeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AppointmentSlotTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

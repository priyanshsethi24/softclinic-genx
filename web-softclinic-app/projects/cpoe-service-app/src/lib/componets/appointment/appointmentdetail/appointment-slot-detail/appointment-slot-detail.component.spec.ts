import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppointmentSlotDetailComponent } from './appointment-slot-detail.component';

describe('AppointmentSlotDetailComponent', () => {
  let component: AppointmentSlotDetailComponent;
  let fixture: ComponentFixture<AppointmentSlotDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AppointmentSlotDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AppointmentSlotDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookAppointmentdetailComponent } from './book-appointmentdetail.component';

describe('BookAppointmentdetailComponent', () => {
  let component: BookAppointmentdetailComponent;
  let fixture: ComponentFixture<BookAppointmentdetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BookAppointmentdetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BookAppointmentdetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

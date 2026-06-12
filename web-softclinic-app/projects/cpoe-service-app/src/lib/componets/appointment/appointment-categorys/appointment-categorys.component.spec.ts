import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AppointmentCategorysComponent } from './appointment-categorys.component';

describe('AppointmentCategorysComponent', () => {
  let component: AppointmentCategorysComponent;
  let fixture: ComponentFixture<AppointmentCategorysComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AppointmentCategorysComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AppointmentCategorysComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

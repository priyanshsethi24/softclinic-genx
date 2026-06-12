import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AppointmentCategorysDetailComponent } from './appointment-categorys-detail.component';

describe('AppointmentCategorysDetailComponent', () => {
  let component: AppointmentCategorysDetailComponent;
  let fixture: ComponentFixture<AppointmentCategorysDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AppointmentCategorysDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AppointmentCategorysDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

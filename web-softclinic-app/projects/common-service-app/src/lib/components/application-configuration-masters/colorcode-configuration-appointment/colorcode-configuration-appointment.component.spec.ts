import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ColorcodeConfigurationAppointmentComponent } from './colorcode-configuration-appointment.component';

describe('ColorcodeConfigurationAppointmentComponent', () => {
  let component: ColorcodeConfigurationAppointmentComponent;
  let fixture: ComponentFixture<ColorcodeConfigurationAppointmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ColorcodeConfigurationAppointmentComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ColorcodeConfigurationAppointmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

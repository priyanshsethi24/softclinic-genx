import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RadiologyDoctorLinkComponent } from './radiology-doctor-link.component';

describe('RadiologyDoctorLinkComponent', () => {
  let component: RadiologyDoctorLinkComponent;
  let fixture: ComponentFixture<RadiologyDoctorLinkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RadiologyDoctorLinkComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RadiologyDoctorLinkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

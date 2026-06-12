import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RadiologyTemplateDoctorLinkDetailComponent } from './radiology-template-doctor-link-detail.component';

describe('RadiologyTemplateDoctorLinkDetailComponent', () => {
  let component: RadiologyTemplateDoctorLinkDetailComponent;
  let fixture: ComponentFixture<RadiologyTemplateDoctorLinkDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RadiologyTemplateDoctorLinkDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RadiologyTemplateDoctorLinkDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

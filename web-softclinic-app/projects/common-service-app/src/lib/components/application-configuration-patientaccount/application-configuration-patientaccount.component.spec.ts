import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationConfigurationPatientaccountComponent } from './application-configuration-patientaccount.component';

describe('ApplicationConfigurationPatientaccountComponent', () => {
  let component: ApplicationConfigurationPatientaccountComponent;
  let fixture: ComponentFixture<ApplicationConfigurationPatientaccountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApplicationConfigurationPatientaccountComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ApplicationConfigurationPatientaccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

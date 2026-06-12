import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LicenseAccountRegistrationComponent } from './license-account-registration.component';

describe('LicenseAccountRegistrationComponent', () => {
  let component: LicenseAccountRegistrationComponent;
  let fixture: ComponentFixture<LicenseAccountRegistrationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LicenseAccountRegistrationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LicenseAccountRegistrationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

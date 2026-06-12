import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationConfigurationBedmanagementComponent } from './application-configuration-bedmanagement.component';

describe('ApplicationConfigurationBedmanagementComponent', () => {
  let component: ApplicationConfigurationBedmanagementComponent;
  let fixture: ComponentFixture<ApplicationConfigurationBedmanagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApplicationConfigurationBedmanagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ApplicationConfigurationBedmanagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

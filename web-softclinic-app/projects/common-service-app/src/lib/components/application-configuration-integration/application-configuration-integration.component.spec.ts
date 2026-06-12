import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationConfigurationIntegrationComponent } from './application-configuration-integration.component';

describe('ApplicationConfigurationIntegrationComponent', () => {
  let component: ApplicationConfigurationIntegrationComponent;
  let fixture: ComponentFixture<ApplicationConfigurationIntegrationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApplicationConfigurationIntegrationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ApplicationConfigurationIntegrationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

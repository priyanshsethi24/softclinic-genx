import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceInformationSettingsComponent } from './service-information-settings.component';

describe('ServiceInformationSettingsComponent', () => {
  let component: ServiceInformationSettingsComponent;
  let fixture: ComponentFixture<ServiceInformationSettingsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceInformationSettingsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceInformationSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

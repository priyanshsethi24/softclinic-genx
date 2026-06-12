import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceInformationSettingsDetailComponent } from './service-information-settings-detail.component';

describe('ServiceInformationSettingsDetailComponent', () => {
  let component: ServiceInformationSettingsDetailComponent;
  let fixture: ComponentFixture<ServiceInformationSettingsDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceInformationSettingsDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceInformationSettingsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

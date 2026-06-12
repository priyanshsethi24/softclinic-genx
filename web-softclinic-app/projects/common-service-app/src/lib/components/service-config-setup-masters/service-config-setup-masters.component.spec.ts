import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceConfigSetupMastersComponent } from './service-config-setup-masters.component';

describe('ServiceConfigSetupMastersComponent', () => {
  let component: ServiceConfigSetupMastersComponent;
  let fixture: ComponentFixture<ServiceConfigSetupMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceConfigSetupMastersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceConfigSetupMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceConfigSetupMastersDetailComponent } from './service-config-setup-masters-detail.component';

describe('ServiceConfigSetupMastersDetailComponent', () => {
  let component: ServiceConfigSetupMastersDetailComponent;
  let fixture: ComponentFixture<ServiceConfigSetupMastersDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceConfigSetupMastersDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceConfigSetupMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceTariffsComponent } from './service-tariffs.component';

describe('ServiceTariffsComponent', () => {
  let component: ServiceTariffsComponent;
  let fixture: ComponentFixture<ServiceTariffsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceTariffsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceTariffsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

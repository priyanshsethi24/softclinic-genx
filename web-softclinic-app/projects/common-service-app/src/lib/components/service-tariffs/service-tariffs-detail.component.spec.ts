import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceTariffsDetailComponent } from './service-tariffs-detail.component';

describe('ServiceTariffsDetailComponent', () => {
  let component: ServiceTariffsDetailComponent;
  let fixture: ComponentFixture<ServiceTariffsDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceTariffsDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceTariffsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

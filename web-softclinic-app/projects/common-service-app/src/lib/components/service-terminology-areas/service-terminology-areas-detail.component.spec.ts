import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceTerminologyAreasDetailComponent } from './service-terminology-areas-detail.component';

describe('ServiceTerminologyAreasDetailComponent', () => {
  let component: ServiceTerminologyAreasDetailComponent;
  let fixture: ComponentFixture<ServiceTerminologyAreasDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceTerminologyAreasDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceTerminologyAreasDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

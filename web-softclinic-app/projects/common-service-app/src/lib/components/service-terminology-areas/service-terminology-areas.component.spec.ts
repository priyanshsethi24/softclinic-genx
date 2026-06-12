import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceTerminologyAreasComponent } from './service-terminology-areas.component';

describe('ServiceTerminologyAreasComponent', () => {
  let component: ServiceTerminologyAreasComponent;
  let fixture: ComponentFixture<ServiceTerminologyAreasComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceTerminologyAreasComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceTerminologyAreasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

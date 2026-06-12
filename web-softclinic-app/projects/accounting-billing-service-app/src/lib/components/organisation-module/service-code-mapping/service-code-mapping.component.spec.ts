import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceCodeMappingComponent } from './service-code-mapping.component';

describe('ServiceCodeMappingComponent', () => {
  let component: ServiceCodeMappingComponent;
  let fixture: ComponentFixture<ServiceCodeMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ServiceCodeMappingComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceCodeMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

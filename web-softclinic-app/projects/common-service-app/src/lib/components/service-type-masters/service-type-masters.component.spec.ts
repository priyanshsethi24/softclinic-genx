import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceTypeMastersComponent } from './service-type-masters.component';

describe('ServiceTypeMastersComponent', () => {
  let component: ServiceTypeMastersComponent;
  let fixture: ComponentFixture<ServiceTypeMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceTypeMastersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceTypeMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

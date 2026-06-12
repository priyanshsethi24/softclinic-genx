import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceTypeMastersDetailComponent } from './service-type-masters-detail.component';

describe('ServiceTypeMastersDetailComponent', () => {
  let component: ServiceTypeMastersDetailComponent;
  let fixture: ComponentFixture<ServiceTypeMastersDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceTypeMastersDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceTypeMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

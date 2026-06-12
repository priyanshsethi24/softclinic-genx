import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceCategoryMastersComponent } from './service-category-masters.component';

describe('ServiceCategoryMastersComponent', () => {
  let component: ServiceCategoryMastersComponent;
  let fixture: ComponentFixture<ServiceCategoryMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceCategoryMastersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceCategoryMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceCategoryMastersDetailComponent } from './service-category-masters-detail.component';

describe('ServiceCategoryMastersDetailComponent', () => {
  let component: ServiceCategoryMastersDetailComponent;
  let fixture: ComponentFixture<ServiceCategoryMastersDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceCategoryMastersDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceCategoryMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

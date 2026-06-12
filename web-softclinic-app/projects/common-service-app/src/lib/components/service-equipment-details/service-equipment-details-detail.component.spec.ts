import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceEquipmentDetailsDetailComponent } from './service-equipment-details-detail.component';

describe('ServiceEquipmentDetailsDetailComponent', () => {
  let component: ServiceEquipmentDetailsDetailComponent;
  let fixture: ComponentFixture<ServiceEquipmentDetailsDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceEquipmentDetailsDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceEquipmentDetailsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

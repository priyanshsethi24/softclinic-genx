import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceEquipmentDetailsComponent } from './service-equipment-details.component';

describe('ServiceEquipmentDetailsComponent', () => {
  let component: ServiceEquipmentDetailsComponent;
  let fixture: ComponentFixture<ServiceEquipmentDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceEquipmentDetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceEquipmentDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

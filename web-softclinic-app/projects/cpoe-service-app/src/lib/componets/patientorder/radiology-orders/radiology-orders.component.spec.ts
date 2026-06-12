import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RadiologyOrdersComponent } from './radiology-orders.component';

describe('RadiologyOrdersComponent', () => {
  let component: RadiologyOrdersComponent;
  let fixture: ComponentFixture<RadiologyOrdersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RadiologyOrdersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RadiologyOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

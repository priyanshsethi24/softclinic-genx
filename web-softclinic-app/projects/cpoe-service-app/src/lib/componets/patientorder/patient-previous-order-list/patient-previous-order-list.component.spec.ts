import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientPreviousOrderListComponent } from './patient-previous-order-list.component';

describe('PatientPreviousOrderListComponent', () => {
  let component: PatientPreviousOrderListComponent;
  let fixture: ComponentFixture<PatientPreviousOrderListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientPreviousOrderListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientPreviousOrderListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

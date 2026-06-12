import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PreviousPatientOrdersComponent } from './previous-patient-orders.component';

describe('PreviousPatientOrdersComponent', () => {
  let component: PreviousPatientOrdersComponent;
  let fixture: ComponentFixture<PreviousPatientOrdersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PreviousPatientOrdersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PreviousPatientOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

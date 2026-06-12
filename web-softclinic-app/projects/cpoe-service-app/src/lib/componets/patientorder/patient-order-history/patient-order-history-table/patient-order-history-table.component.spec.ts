import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientOrderHistoryTableComponent } from './patient-order-history-table.component';

describe('PatientOrderHistoryTableComponent', () => {
  let component: PatientOrderHistoryTableComponent;
  let fixture: ComponentFixture<PatientOrderHistoryTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientOrderHistoryTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientOrderHistoryTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

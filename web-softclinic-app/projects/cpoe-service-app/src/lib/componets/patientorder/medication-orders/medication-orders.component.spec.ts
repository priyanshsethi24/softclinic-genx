import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MedicationOrdersComponent } from './medication-orders.component';

describe('MedicationOrdersComponent', () => {
  let component: MedicationOrdersComponent;
  let fixture: ComponentFixture<MedicationOrdersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MedicationOrdersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MedicationOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

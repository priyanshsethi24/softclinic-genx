import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CpoeMedicationorderComponent } from './cpoe-medicationorder.component';

describe('CpoeMedicationorderComponent', () => {
  let component: CpoeMedicationorderComponent;
  let fixture: ComponentFixture<CpoeMedicationorderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CpoeMedicationorderComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CpoeMedicationorderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

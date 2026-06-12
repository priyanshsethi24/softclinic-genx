import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExpiredPatientListComponent } from './expired-patient-list.component';

describe('ExpiredPatientListComponent', () => {
  let component: ExpiredPatientListComponent;
  let fixture: ComponentFixture<ExpiredPatientListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExpiredPatientListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExpiredPatientListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

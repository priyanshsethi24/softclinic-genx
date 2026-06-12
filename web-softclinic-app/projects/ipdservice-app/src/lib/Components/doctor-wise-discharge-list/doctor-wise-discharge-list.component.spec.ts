import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DoctorWiseDischargeListComponent } from './doctor-wise-discharge-list.component';

describe('DoctorWiseDischargeListComponent', () => {
  let component: DoctorWiseDischargeListComponent;
  let fixture: ComponentFixture<DoctorWiseDischargeListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DoctorWiseDischargeListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DoctorWiseDischargeListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

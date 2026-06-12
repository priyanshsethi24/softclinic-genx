import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DoctorShareRewardDetailsComponent } from './doctor-share-reward-details.component';

describe('DoctorShareRewardDetailsComponent', () => {
  let component: DoctorShareRewardDetailsComponent;
  let fixture: ComponentFixture<DoctorShareRewardDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DoctorShareRewardDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DoctorShareRewardDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

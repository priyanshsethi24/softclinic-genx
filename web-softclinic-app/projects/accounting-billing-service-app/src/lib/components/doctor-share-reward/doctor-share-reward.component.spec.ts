import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DoctorShareRewardComponent } from './doctor-share-reward.component';

describe('DoctorShareRewardComponent', () => {
  let component: DoctorShareRewardComponent;
  let fixture: ComponentFixture<DoctorShareRewardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DoctorShareRewardComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DoctorShareRewardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FollowupPatientListComponent } from './followup-patient-list.component';

describe('FollowupPatientListComponent', () => {
  let component: FollowupPatientListComponent;
  let fixture: ComponentFixture<FollowupPatientListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FollowupPatientListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FollowupPatientListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

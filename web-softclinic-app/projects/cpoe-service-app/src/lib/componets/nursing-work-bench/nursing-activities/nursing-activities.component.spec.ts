import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NursingActivitiesComponent } from './nursing-activities.component';

describe('NursingActivitiesComponent', () => {
  let component: NursingActivitiesComponent;
  let fixture: ComponentFixture<NursingActivitiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NursingActivitiesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NursingActivitiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

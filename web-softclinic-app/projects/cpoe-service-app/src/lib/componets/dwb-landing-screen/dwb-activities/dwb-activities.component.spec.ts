import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DwbActivitiesComponent } from './dwb-activities.component';

describe('DwbActivitiesComponent', () => {
  let component: DwbActivitiesComponent;
  let fixture: ComponentFixture<DwbActivitiesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DwbActivitiesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DwbActivitiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

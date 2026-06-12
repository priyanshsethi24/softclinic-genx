import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HolidayMasterDetailComponent } from './holiday-master-detail.component';

describe('HolidayMasterDetailComponent', () => {
  let component: HolidayMasterDetailComponent;
  let fixture: ComponentFixture<HolidayMasterDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HolidayMasterDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HolidayMasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

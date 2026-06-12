import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OperationCalendarComponent } from './operation-calendar.component';

describe('OperationCalendarComponent', () => {
  let component: OperationCalendarComponent;
  let fixture: ComponentFixture<OperationCalendarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OperationCalendarComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OperationCalendarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

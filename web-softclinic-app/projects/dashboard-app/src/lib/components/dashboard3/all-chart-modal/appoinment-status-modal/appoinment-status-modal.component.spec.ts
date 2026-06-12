import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppoinmentStatusModalComponent } from './appoinment-status-modal.component';

describe('AppoinmentStatusModalComponent', () => {
  let component: AppoinmentStatusModalComponent;
  let fixture: ComponentFixture<AppoinmentStatusModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AppoinmentStatusModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AppoinmentStatusModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

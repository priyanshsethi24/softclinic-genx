import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DischargeRemarksComponent } from './discharge-remarks.component';

describe('DischargeRemarksComponent', () => {
  let component: DischargeRemarksComponent;
  let fixture: ComponentFixture<DischargeRemarksComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DischargeRemarksComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DischargeRemarksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

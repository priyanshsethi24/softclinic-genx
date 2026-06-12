import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DischargePhysicalComponent } from './discharge-physical.component';

describe('DischargePhysicalComponent', () => {
  let component: DischargePhysicalComponent;
  let fixture: ComponentFixture<DischargePhysicalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DischargePhysicalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DischargePhysicalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

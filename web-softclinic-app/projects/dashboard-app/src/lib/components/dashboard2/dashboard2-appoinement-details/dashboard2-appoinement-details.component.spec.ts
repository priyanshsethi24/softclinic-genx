import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Dashboard2AppoinementDetailsComponent } from './dashboard2-appoinement-details.component';

describe('Dashboard2AppoinementDetailsComponent', () => {
  let component: Dashboard2AppoinementDetailsComponent;
  let fixture: ComponentFixture<Dashboard2AppoinementDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ Dashboard2AppoinementDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(Dashboard2AppoinementDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

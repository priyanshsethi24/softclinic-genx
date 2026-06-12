import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RatePlanAuditComponent } from './rate-plan-audit.component';

describe('RatePlanAuditComponent', () => {
  let component: RatePlanAuditComponent;
  let fixture: ComponentFixture<RatePlanAuditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RatePlanAuditComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RatePlanAuditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

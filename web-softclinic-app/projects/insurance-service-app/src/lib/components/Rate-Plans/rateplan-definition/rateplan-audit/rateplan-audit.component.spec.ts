import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RateplanAuditComponent } from './rateplan-audit.component';

describe('RateplanAuditComponent', () => {
  let component: RateplanAuditComponent;
  let fixture: ComponentFixture<RateplanAuditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RateplanAuditComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RateplanAuditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

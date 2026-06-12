import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganisationRateplanAuditComponent } from './organisation-rateplan-audit.component';

describe('OrganisationRateplanAuditComponent', () => {
  let component: OrganisationRateplanAuditComponent;
  let fixture: ComponentFixture<OrganisationRateplanAuditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OrganisationRateplanAuditComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OrganisationRateplanAuditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

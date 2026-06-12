import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContractOrganisationAuditComponent } from './contract-organisation-audit.component';

describe('ContractOrganisationAuditComponent', () => {
  let component: ContractOrganisationAuditComponent;
  let fixture: ComponentFixture<ContractOrganisationAuditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ContractOrganisationAuditComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContractOrganisationAuditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

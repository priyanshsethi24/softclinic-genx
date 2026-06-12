import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContractAuditInformationComponent } from './contract-audit-information.component';

describe('ContractAuditInformationComponent', () => {
  let component: ContractAuditInformationComponent;
  let fixture: ComponentFixture<ContractAuditInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ContractAuditInformationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContractAuditInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

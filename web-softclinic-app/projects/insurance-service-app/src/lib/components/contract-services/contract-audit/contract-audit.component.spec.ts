import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContractAuditComponent } from './contract-audit.component';

describe('ContractAuditComponent', () => {
  let component: ContractAuditComponent;
  let fixture: ComponentFixture<ContractAuditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ContractAuditComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContractAuditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

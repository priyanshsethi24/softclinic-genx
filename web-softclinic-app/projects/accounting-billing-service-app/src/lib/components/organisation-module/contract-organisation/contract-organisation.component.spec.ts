import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContractOrganisationComponent } from './contract-organisation.component';

describe('ContractOrganisationComponent', () => {
  let component: ContractOrganisationComponent;
  let fixture: ComponentFixture<ContractOrganisationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ContractOrganisationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContractOrganisationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

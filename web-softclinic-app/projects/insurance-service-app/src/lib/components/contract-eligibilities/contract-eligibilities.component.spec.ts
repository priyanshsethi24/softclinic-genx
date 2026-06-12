import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContractEligibilitiesComponent } from './contract-eligibilities.component';

describe('ContractEligibilitiesComponent', () => {
  let component: ContractEligibilitiesComponent;
  let fixture: ComponentFixture<ContractEligibilitiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ContractEligibilitiesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContractEligibilitiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

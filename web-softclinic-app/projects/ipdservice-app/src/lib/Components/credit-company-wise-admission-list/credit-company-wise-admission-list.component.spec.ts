import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreditCompanyWiseAdmissionListComponent } from './credit-company-wise-admission-list.component';

describe('CreditCompanyWiseAdmissionListComponent', () => {
  let component: CreditCompanyWiseAdmissionListComponent;
  let fixture: ComponentFixture<CreditCompanyWiseAdmissionListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreditCompanyWiseAdmissionListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreditCompanyWiseAdmissionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

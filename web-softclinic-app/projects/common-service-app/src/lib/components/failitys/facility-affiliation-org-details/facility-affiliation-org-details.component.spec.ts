import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FacilityAffiliationOrgDetailsComponent } from './facility-affiliation-org-details.component';

describe('FacilityAffiliationOrgDetailsComponent', () => {
  let component: FacilityAffiliationOrgDetailsComponent;
  let fixture: ComponentFixture<FacilityAffiliationOrgDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FacilityAffiliationOrgDetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FacilityAffiliationOrgDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

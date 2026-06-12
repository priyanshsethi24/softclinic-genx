import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganisationRateplanSearchcriteriaComponent } from './organisation-rateplan-searchcriteria.component';

describe('OrganisationRateplanSearchcriteriaComponent', () => {
  let component: OrganisationRateplanSearchcriteriaComponent;
  let fixture: ComponentFixture<OrganisationRateplanSearchcriteriaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OrganisationRateplanSearchcriteriaComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OrganisationRateplanSearchcriteriaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

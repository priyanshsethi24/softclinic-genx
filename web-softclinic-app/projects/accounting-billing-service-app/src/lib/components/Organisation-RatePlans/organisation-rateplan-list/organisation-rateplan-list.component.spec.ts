import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganisationRateplanListComponent } from './organisation-rateplan-list.component';

describe('OrganisationRateplanListComponent', () => {
  let component: OrganisationRateplanListComponent;
  let fixture: ComponentFixture<OrganisationRateplanListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OrganisationRateplanListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OrganisationRateplanListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

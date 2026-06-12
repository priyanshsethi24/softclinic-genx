import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganisationRateplanDefinationComponent } from './organisation-rateplan-defination.component';

describe('OrganisationRateplanDefinationComponent', () => {
  let component: OrganisationRateplanDefinationComponent;
  let fixture: ComponentFixture<OrganisationRateplanDefinationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OrganisationRateplanDefinationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OrganisationRateplanDefinationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
